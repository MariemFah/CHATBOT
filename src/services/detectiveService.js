/**
 * detectiveService.js — couche d'accès aux données.
 *
 * 1. Analyse locale (detectiveEngine) : toujours calculée, elle sert aussi de secours.
 * 2. Jev décide : la fonction serveur /api/verdict (dossier api/) demande au modèle de
 *    décision Jev (TypeSafe AI), pour chaque réponse, la probabilité qu'elle ait été
 *    écrite par une IA. Suspicion finale = 60 % Jev + 40 % analyse locale.
 *    Si Jev échoue, un juge de secours (Gemini) prend le relais ; si tout échoue,
 *    seule l'analyse locale est utilisée.
 * 3. Gemini interroge : /api/question écrit les questions de relance (requestFollowUp).
 *
 * VITE_API_URL (facultatif) : adresse d'un autre serveur qui expose POST /api/verdict.
 * Sans elle, le site appelle sa propre fonction /api/verdict (même adresse que le site).
 *
 * Contrat de /api/verdict :
 *   requête : { lang, early, answers: [{ qid, question, text, responseTimeMs, pasted, pastedChars, keystrokes, backspaces }] }
 *   réponse : { scores: [probabilité IA de 0 à 1 pour chaque réponse], model: 'typesafe-ai/jev' }
 *
 * Contrat de /api/question :
 *   requête : { lang, history: [{ question, text }] }
 *   réponse : { question: 'texte de la relance', model: 'google/gemini-2.5-flash-lite' }
 */
import { AI_THRESHOLD, HUMAN_THRESHOLD, buildVerdict } from '../logic/detectiveEngine.js';
import { translate } from '../i18n/translations.js';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const isBackendEnabled = Boolean(API_URL);

/** Pas d'appel quand la page est ouverte comme fichier local. */
const canCallApi = () => typeof window !== 'undefined' && window.location.protocol !== 'file:';

async function post(path, body, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Combine les probabilités de Jev avec le verdict local. */
function combineWithJev(local, scores, model) {
  const avgJev = scores.reduce((s, p) => s + p, 0) / scores.length;
  const suspicion = Math.round(Math.min(96, Math.max(4, 0.6 * avgJev * 100 + 0.4 * local.suspicion)));
  let verdict = 'UNCERTAIN';
  if (local.answered >= 2 && suspicion >= AI_THRESHOLD) verdict = 'AI';
  else if (local.answered >= 2 && suspicion <= HUMAN_THRESHOLD) verdict = 'HUMAN';

  // On garde les indices qui vont dans le sens du nouveau verdict.
  const topClues = local.clues
    .filter((c) => (verdict === 'AI' ? c.weight > 0 : verdict === 'HUMAN' ? c.weight < 0 : true))
    .slice(0, 3)
    .map((c) => c.id);

  return {
    ...local,
    suspicion,
    verdict,
    topClues,
    reasoningKey: local.answered < 2 ? 'tooFew' : verdict,
    jev: { model: model || 'jev', scores },
  };
}

/**
 * Renvoie { result, fallback } — fallback = true si un serveur explicitement configuré a échoué.
 */
export async function requestVerdict(answers, { early = false, lang = 'fr' } = {}) {
  const local = buildVerdict(answers, { early });
  if (!answers.length || !canCallApi()) return { result: local, fallback: false };

  try {
    const payload = answers.map(({ analysis, ...rest }) => ({
      ...rest,
      question: rest.question || translate(lang, `questions.${rest.qid}`),
    }));
    const remote = await post('/api/verdict', { lang, early, answers: payload });
    const valid =
      Array.isArray(remote.scores) &&
      remote.scores.length === answers.length &&
      remote.scores.every((p) => typeof p === 'number' && p >= 0 && p <= 1);
    if (!valid) throw new Error('Réponse invalide');
    return { result: combineWithJev(local, remote.scores, remote.model), fallback: false };
  } catch (error) {
    // Sans serveur configuré (VITE_API_URL), l'absence de Jev est normale : pas de message.
    if (isBackendEnabled) console.warn('[chatboot] backend indisponible, analyse locale utilisée :', error);
    return { result: local, fallback: isBackendEnabled };
  }
}

/**
 * Gemini interroge : demande une question de relance sur les derniers échanges.
 * Renvoie { question, model } ou null (pas de serveur, lenteur, erreur) :
 * le détective pose alors la question prévue.
 */
export async function requestFollowUp(answers, { lang = 'fr' } = {}) {
  if (!answers.length || !canCallApi()) return null;
  try {
    const history = answers.slice(-3).map((a) => ({
      question: a.question || translate(lang, `questions.${a.qid}`),
      text: a.text,
    }));
    const remote = await post('/api/question', { lang, history }, 5000);
    const question = typeof remote.question === 'string' ? remote.question.trim() : '';
    if (question.length < 8) throw new Error('Question invalide');
    return { question: question.slice(0, 240), model: remote.model || 'gemini' };
  } catch (error) {
    if (isBackendEnabled) console.warn('[chatboot] relance indisponible, question prévue utilisée :', error);
    return null;
  }
}
