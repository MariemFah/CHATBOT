/**
 * detectiveService.js — couche d'accès aux données.
 *
 * 1. Analyse locale (detectiveEngine) : toujours calculée, elle sert aussi de secours.
 * 2. Modèle Jev (TypeSafe) : une fois le site sur Vercel avec la variable TYPESAFE_API_KEY,
 *    la fonction serveur /api/verdict (dossier api/) demande à Jev, pour chaque réponse,
 *    la probabilité qu'elle ait été écrite par une IA.
 *    Suspicion finale = 60 % Jev + 40 % analyse locale.
 * 3. Si Jev n'est pas configuré ou ne répond pas, seule l'analyse locale est utilisée.
 *
 * VITE_API_URL (facultatif) : adresse d'un autre serveur qui expose POST /api/verdict.
 * Sans elle, le site appelle sa propre fonction /api/verdict (même adresse que le site).
 *
 * Contrat de /api/verdict :
 *   requête : { lang, early, answers: [{ qid, question, text, responseTimeMs, pasted, pastedChars, keystrokes, backspaces }] }
 *   réponse : { scores: [probabilité IA de 0 à 1 pour chaque réponse], model: 'jev-...' }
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
      question: translate(lang, `questions.${rest.qid}`),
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
