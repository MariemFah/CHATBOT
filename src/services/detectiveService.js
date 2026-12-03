/**
 * detectiveService.js — couche d'accès aux données.
 *
 * Aujourd'hui : simulation locale (detectiveEngine).
 * Demain : si VITE_API_URL est défini, le verdict est demandé au backend
 * (POST {VITE_API_URL}/api/verdict). En cas d'erreur, on retombe sur l'analyse locale.
 *
 * Contrat attendu du backend (indicatif) :
 *   requête  : { lang, early, answers: [{ qid, text, responseTimeMs, pasted, pastedChars, keystrokes, backspaces }] }
 *   réponse  : { verdict: 'HUMAN'|'AI'|'UNCERTAIN', suspicion: number, clues?: [], contradictions?: [], reasoningKey?: string, topClues?: [] }
 */
import { buildVerdict } from '../logic/detectiveEngine.js';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const isBackendEnabled = Boolean(API_URL);

async function post(path, body, timeoutMs = 8000) {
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

/**
 * Renvoie { result, fallback } — fallback = true si le backend a échoué.
 */
export async function requestVerdict(answers, { early = false, lang = 'fr' } = {}) {
  const local = buildVerdict(answers, { early });
  if (!isBackendEnabled) return { result: local, fallback: false };

  try {
    const payload = answers.map(({ analysis, ...rest }) => rest);
    const remote = await post('/api/verdict', { lang, early, answers: payload });
    return { result: { ...local, ...remote }, fallback: false };
  } catch (error) {
    console.warn('[chatboot] backend indisponible, analyse locale utilisée :', error);
    return { result: local, fallback: true };
  }
}
