import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_QUESTIONS,
  aggregateClues,
  analyzeAnswer,
  computeSuspicion,
  FOLLOW_UP,
  isFollowUpSlot,
  pickComment,
  pickQuestions,
} from '../logic/detectiveEngine.js';
import { requestFollowUp, requestVerdict } from '../services/detectiveService.js';

let counter = 0;
const nextId = () => `msg-${Date.now()}-${counter++}`;
const thinkDelay = () => 800 + Math.random() * 900;

/**
 * Statuts possibles :
 *  - 'thinking'  : le détective prépare son message
 *  - 'waiting'   : une question attend la réponse du visiteur
 *  - 'finishing' : analyse finale en cours
 *  - 'verdict'   : verdict rendu
 */
export function useInvestigation(lang) {
  const [total, setTotalState] = useState(DEFAULT_QUESTIONS);
  const [messages, setMessages] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [status, setStatus] = useState('thinking');
  const [verdict, setVerdict] = useState(null);

  const timers = useRef([]);
  const gameId = useRef(0);
  const askedAt = useRef(0);
  const questionsRef = useRef([]);
  const followUpsRef = useRef([]); // relances écrites par Gemini, par position
  const answersRef = useRef([]);
  const totalRef = useRef(DEFAULT_QUESTIONS);
  const statusRef = useRef('thinking');
  const finishedRef = useRef(false);
  const langRef = useRef(lang);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const updateStatus = useCallback((value) => {
    statusRef.current = value;
    setStatus(value);
  }, []);

  const later = useCallback((fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const push = useCallback((message) => {
    setMessages((list) => [...list, { id: nextId(), time: Date.now(), ...message }]);
  }, []);

  const askQuestion = useCallback(
    (index, followUp = null) => {
      followUpsRef.current[index] = followUp;
      push({
        role: 'detective',
        kind: 'question',
        qid: followUp ? FOLLOW_UP : questionsRef.current[index],
        text: followUp ? followUp.question : undefined,
        generatedBy: followUp ? followUp.model : undefined,
        index,
        total: totalRef.current,
      });
      askedAt.current = Date.now();
      updateStatus('waiting');
    },
    [push, updateStatus]
  );

  const finish = useCallback(
    (early) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      updateStatus('finishing');
      const token = gameId.current;

      later(() => {
        push({ role: 'detective', kind: 'text', key: early ? 'detective.closingEarly' : 'detective.closing' });
        later(async () => {
          const { result, fallback } = await requestVerdict(answersRef.current, { early, lang: langRef.current });
          if (token !== gameId.current) return; // partie relancée entre-temps
          if (fallback) push({ role: 'system', kind: 'text', key: 'errors.backend' });
          setVerdict(result);
          updateStatus('verdict');
        }, 1500);
      }, 500);
    },
    [later, push, updateStatus]
  );

  const start = useCallback(
    (count = totalRef.current) => {
      clearTimers();
      gameId.current += 1;
      finishedRef.current = false;
      totalRef.current = count;
      questionsRef.current = pickQuestions(count);
      followUpsRef.current = [];
      answersRef.current = [];
      setAnswers([]);
      setVerdict(null);
      setMessages([]);
      updateStatus('thinking');

      const variant = Math.floor(Math.random() * 10);
      later(() => {
        push({ role: 'detective', kind: 'text', key: 'detective.intro', params: { variant, total: count } });
        later(() => askQuestion(0), thinkDelay());
      }, 700);
    },
    [askQuestion, clearTimers, later, push, updateStatus]
  );

  // Démarrage automatique de la première enquête
  useEffect(() => {
    start(DEFAULT_QUESTIONS);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Envoie une réponse. Retourne true si elle a été acceptée. */
  const submit = useCallback(
    (text, meta = {}) => {
      if (statusRef.current !== 'waiting' || finishedRef.current) return false;

      const index = answersRef.current.length;
      const responseTimeMs = Date.now() - askedAt.current;
      const askedFollowUp = followUpsRef.current[index];
      const answer = {
        qid: askedFollowUp ? FOLLOW_UP : questionsRef.current[index],
        ...(askedFollowUp && { question: askedFollowUp.question }),
        text,
        responseTimeMs,
        pasted: Boolean(meta.pasted),
        pastedChars: meta.pastedChars || 0,
        keystrokes: meta.keystrokes || 0,
        backspaces: meta.backspaces || 0,
        answeredAt: Date.now(),
      };
      answer.analysis = analyzeAnswer(answer);

      answersRef.current = [...answersRef.current, answer];
      setAnswers(answersRef.current);
      push({ role: 'visitor', kind: 'answer', text, meta: { pasted: answer.pasted, responseTimeMs } });
      updateStatus('thinking');

      // Gemini interroge : la relance se prépare pendant que le détective commente.
      const next = answersRef.current.length;
      const token = gameId.current;
      const nextFollowUp =
        next < totalRef.current && isFollowUpSlot(next, totalRef.current)
          ? requestFollowUp(answersRef.current, { lang: langRef.current })
          : null;

      later(() => {
        const comment = pickComment(answer.analysis);
        push({ role: 'detective', kind: 'text', key: `comments.${comment.id}`, params: { variant: comment.variant } });

        if (answersRef.current.length >= totalRef.current) finish(false);
        else
          later(async () => {
            const generated = nextFollowUp ? await nextFollowUp : null;
            if (token !== gameId.current || finishedRef.current) return; // partie relancée ou quittée
            askQuestion(next, generated);
          }, 650 + Math.random() * 500);
      }, thinkDelay());

      return true;
    },
    [askQuestion, finish, later, push, updateStatus]
  );

  /** Quitte l'interrogatoire : verdict anticipé. */
  const quit = useCallback(() => {
    if (finishedRef.current) return;
    clearTimers();
    finish(true);
  }, [clearTimers, finish]);

  const restart = useCallback(() => start(totalRef.current), [start]);

  /** Change le nombre de questions (5 à 8) tant qu'aucune réponse n'a été donnée. */
  const setTotal = useCallback(
    (value) => {
      if (answersRef.current.length > 0 || finishedRef.current) return;
      setTotalState(value);
      start(value);
    },
    [start]
  );

  const liveSuspicion = useMemo(() => (answers.length ? computeSuspicion(answers) : null), [answers]);
  const liveClues = useMemo(() => aggregateClues(answers).slice(0, 4), [answers]);

  return {
    total,
    setTotal,
    canChangeTotal: answers.length === 0 && status !== 'finishing' && status !== 'verdict',
    messages,
    answers,
    answeredCount: answers.length,
    status,
    isThinking: status === 'thinking' || status === 'finishing',
    isClosed: status === 'finishing' || status === 'verdict',
    canAnswer: status === 'waiting',
    verdict,
    liveSuspicion,
    liveClues,
    submit,
    quit,
    restart,
  };
}
