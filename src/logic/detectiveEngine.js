/**
 * detectiveEngine.js — logique métier pure (aucune dépendance React).
 *
 * - choisit les questions de l'interrogatoire
 * - analyse chaque réponse et produit des « signaux » pondérés
 *   (poids > 0 : penche vers l'IA, poids < 0 : penche vers l'humain)
 * - calcule un score de suspicion et un verdict final
 *
 * ⚠️ Le temps de réponse et le copier-coller sont des indices FAIBLES :
 * leurs poids sont volontairement modérés et le verdict reste une estimation ludique.
 */

export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 8;
export const DEFAULT_QUESTIONS = 6;
export const MAX_ANSWER_LENGTH = 2000;

const QUESTION_POOL = [
  'morning',
  'food',
  'rain',
  'mistake',
  'joke',
  'pizza',
  'dream',
  'math',
  'feeling',
  'tuesday',
  'neighborhood',
];
const FINAL_QUESTION = 'areYouAI';

export const AI_THRESHOLD = 62;
export const HUMAN_THRESHOLD = 38;

/* ------------------------------------------------------------------ */
/* Utilitaires                                                          */
/* ------------------------------------------------------------------ */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Construit une regex « mot entier » compatible avec les accents. */
const words = (list) => new RegExp(`(^|[^\\p{L}])(${list.join('|')})(?=$|[^\\p{L}])`, 'iu');

const SLANG = words([
  'mdr', 'ptdr', 'lol', 'jsp', 'chais pas', 'chépa', 'ouais', 'bah', 'genre', 'wesh', 'tkt', 'grave',
  'trop bien', 'osef', 'bref', 'idk', 'lmao', 'gonna', 'wanna', 'dunno', 'kinda', 'tbh', 'nah', 'yeah',
  'haha+', 'hihi', 'xd', 'omg',
]);
const HESITATION = words(['euh+', 'heu+', 'hmm+', 'bof', 'um+', 'uh+', 'erm', 'je sais pas trop', 'not sure']);
const ANECDOTE = words([
  'hier', 'ce matin', 'ce soir', 'quand j’étais', "quand j'étais", 'ma mère', 'mon père', 'ma grand-mère',
  'mon frère', 'ma sœur', 'mon pote', 'ma copine', 'mon chat', 'mon chien', 'au lycée', 'à la fac',
  'yesterday', 'this morning', 'when i was', 'my mom', 'my mum', 'my dad', 'my grandma', 'my brother',
  'my sister', 'my friend', 'my cat', 'my dog',
]);
const AI_ADMISSION =
  /(en tant qu[’']?(une? )?(ia|intelligence artificielle|mod[eè]le de langage)|as an (ai|artificial intelligence|language model)|je n[’']ai pas (de |d[’'])(corps|émotions|expériences personnelles|souvenirs)|i (don[’']t|do not) have (personal|feelings|a body|emotions))/iu;
const FORMAL = [
  /il est important de (noter|souligner)/iu,
  /it is (important|worth) (to note|noting)/iu,
  /en conclusion|in conclusion|en résumé|in summary/iu,
  /par ailleurs|de plus,|furthermore|moreover|additionally/iu,
  /cependant,|néanmoins|however,|nevertheless/iu,
  /n[’']hésitez pas|feel free to|j[’']espère que cela|i hope this helps/iu,
  /plusieurs facteurs|various factors|il convient de/iu,
];
const EMOJI = /\p{Extended_Pictographic}|(^|\s)[:;=]-?[)(DPp]/u;
const YES = /^(oui|yes|yep|yeah|bien sûr|évidemment|of course|absolument)(?=$|[^\p{L}])/iu;
const NO = /^(non|no|nope|nan|pas du tout|absolument pas|bien sûr que non|of course not|certainly not)(?=$|[^\p{L}])/iu;

/* ------------------------------------------------------------------ */
/* Questions                                                            */
/* ------------------------------------------------------------------ */

/** Tire `total` questions variées ; la dernière est toujours « êtes-vous une IA ? ». */
export function pickQuestions(total = DEFAULT_QUESTIONS) {
  const count = clamp(total, MIN_QUESTIONS, MAX_QUESTIONS);
  return [...shuffle(QUESTION_POOL).slice(0, count - 1), FINAL_QUESTION];
}

/** Identifiant des questions de relance écrites par Gemini (api/question.js). */
export const FOLLOW_UP = 'followUp';

/**
 * Gemini interroge : les questions 2, 4 (et 6) sont des relances sur la réponse
 * précédente. La première et la dernière (« êtes-vous une IA ? ») restent prévues.
 * Si Gemini ne répond pas à temps, la question prévue à cette place est posée.
 */
export const isFollowUpSlot = (index, total) => index % 2 === 1 && index < total - 1;

/* ------------------------------------------------------------------ */
/* Analyse d'une réponse                                                */
/* ------------------------------------------------------------------ */

/**
 * @param {{ qid:string, text:string, responseTimeMs:number, pasted:boolean,
 *           pastedChars:number, keystrokes:number, backspaces:number }} answer
 * @returns {{ signals: {id:string, weight:number}[], score:number }}
 */
export function analyzeAnswer(answer) {
  const { qid, responseTimeMs = 0, pasted = false, pastedChars = 0, keystrokes = 0, backspaces = 0 } = answer;
  const text = (answer.text || '').trim();
  const lower = text.toLowerCase();
  const len = text.length;
  const secs = Math.max(responseTimeMs / 1000, 0.5);
  const typedChars = Math.max(0, len - pastedChars);
  const signals = [];
  const add = (id, weight) => signals.push({ id, weight });

  // Indices comportementaux (faibles)
  const mostlyPasted = pasted && pastedChars >= len * 0.5 && len > 20;
  if (mostlyPasted) add('pasted', 12);
  else if (len > 40 && typedChars / secs > 14) add('superhumanSpeed', 10);
  if (!pasted && backspaces >= 4) add('corrections', -6);
  if (!pasted && secs > 25 && keystrokes > 20) add('deliberate', -3);

  // Indices de style « machine »
  if (AI_ADMISSION.test(lower)) add('aiAdmission', 22);
  const formalHits = FORMAL.filter((re) => re.test(lower)).length;
  if (formalHits) add('formalPhrases', Math.min(18, formalHits * 6));
  if (len > 450) add('verbose', 8);
  if (text.split('\n').length >= 3 && /(^|\n)\s*([-*•]|\d+[.)])\s+/.test(text)) add('structured', 8);
  const slang = SLANG.test(lower);
  if (len > 80 && /^\p{Lu}/u.test(text) && /[.!?…]$/.test(text) && !/\s{2,}/.test(text) && !slang) {
    add('polished', 5);
  }

  // Indices de style « humain »
  if (slang) add('slang', -10);
  if (EMOJI.test(text)) add('emoji', -5);
  if (len > 0 && (/^\p{Ll}/u.test(text) || !/[.!?…)"»]$/.test(text))) add('casual', -4);
  if (/(\p{L})\1{2,}/iu.test(text) || /[!?]{2,}/.test(text)) add('expressive', -5);
  if (len < 25) add('terse', -6);
  if (HESITATION.test(lower)) add('hesitation', -6);
  if (ANECDOTE.test(lower)) add('anecdote', -5);

  // Questions spéciales
  if (qid === 'math') {
    if (/(^|\D)391(\D|$)/.test(text)) {
      if (secs < 6) add('calculator', 8);
    } else if (/\d/.test(text)) {
      add('humanError', -6);
    }
  }
  if (qid === FINAL_QUESTION && YES.test(text)) add('confession', 20);

  const score = signals.reduce((sum, s) => sum + s.weight, 0);
  return { signals, score };
}

/** Choisit le commentaire du détective après une réponse (signal le plus fort). */
export function pickComment(analysis) {
  const strongest = [...analysis.signals].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0];
  const useSignal = strongest && Math.abs(strongest.weight) >= 5 && Math.random() > 0.15;
  return { id: useSignal ? strongest.id : 'neutral', variant: Math.floor(Math.random() * 10) };
}

/* ------------------------------------------------------------------ */
/* Verdict                                                              */
/* ------------------------------------------------------------------ */

function detectContradictions(answers) {
  const out = [];
  const has = (a, id) => a.analysis.signals.some((s) => s.id === id);
  const others = answers.filter((a) => a.qid !== FINAL_QUESTION);
  const avgOthers = others.length ? others.reduce((s, a) => s + a.analysis.score, 0) / others.length : 0;

  if (answers.some((a) => has(a, 'pasted') && (has(a, 'slang') || has(a, 'emoji')))) out.push('pastedButCasual');

  const final = answers.find((a) => a.qid === FINAL_QUESTION);
  if (final && others.length >= 2) {
    if (NO.test(final.text.trim()) && avgOthers >= 8) out.push('deniesButMachineLike');
    if (has(final, 'confession') && avgOthers <= -6) out.push('confessesButHuman');
  }

  const lengths = answers.map((a) => a.text.trim().length);
  if (lengths.length >= 3) {
    const max = Math.max(...lengths);
    const min = Math.max(1, Math.min(...lengths));
    if (max > 200 && max / min > 8) out.push('inconsistentLength');
  }

  const humanLike = answers.filter((a) => a.analysis.score <= -6).length;
  const machineLike = answers.filter((a) => a.analysis.score >= 8).length;
  if (humanLike >= 2 && machineLike >= 2) out.push('mixedStyle');

  return out;
}

/** Score de suspicion (0–100) : 50 = neutre. */
export function computeSuspicion(answers) {
  if (!answers.length) return 50;
  const avg = answers.reduce((s, a) => s + a.analysis.score, 0) / answers.length;
  return Math.round(clamp(50 + avg * 2.4, 4, 96));
}

/** Agrège les signaux de toutes les réponses en indices triés par importance. */
export function aggregateClues(answers) {
  const map = new Map();
  answers.forEach((a) =>
    a.analysis.signals.forEach((s) => {
      const entry = map.get(s.id) || { id: s.id, weight: 0, count: 0 };
      entry.weight += s.weight;
      entry.count += 1;
      map.set(s.id, entry);
    })
  );
  return [...map.values()]
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
    .map((c) => ({ ...c, leaning: c.weight > 0 ? 'ai' : 'human' }));
}

/**
 * Construit le verdict final.
 * @returns {{ verdict:'HUMAN'|'AI'|'UNCERTAIN', suspicion:number, clues:object[],
 *             contradictions:string[], reasoningKey:string, topClues:string[],
 *             answered:number, early:boolean, avgResponseMs:number, caseId:string }}
 */
export function buildVerdict(answers, { early = false } = {}) {
  const n = answers.length;
  let suspicion = computeSuspicion(answers);
  const clues = aggregateClues(answers);
  const contradictions = detectContradictions(answers);

  // Les contradictions rendent le détective plus prudent : on se rapproche de 50 %.
  if (contradictions.length) {
    suspicion = Math.round(suspicion + (50 - suspicion) * Math.min(0.45, 0.15 * contradictions.length));
  }

  let verdict = 'UNCERTAIN';
  if (n >= 2 && suspicion >= AI_THRESHOLD) verdict = 'AI';
  else if (n >= 2 && suspicion <= HUMAN_THRESHOLD) verdict = 'HUMAN';

  const topClues = clues
    .filter((c) => (verdict === 'AI' ? c.weight > 0 : verdict === 'HUMAN' ? c.weight < 0 : true))
    .slice(0, 3)
    .map((c) => c.id);

  const avgResponseMs = n ? Math.round(answers.reduce((s, a) => s + a.responseTimeMs, 0) / n) : 0;

  return {
    verdict,
    suspicion,
    clues,
    contradictions,
    reasoningKey: n < 2 ? 'tooFew' : verdict,
    topClues,
    answered: n,
    early,
    avgResponseMs,
    followUps: answers.filter((a) => a.qid === FOLLOW_UP).length,
    caseId: String(Date.now()).slice(-5),
  };
}
