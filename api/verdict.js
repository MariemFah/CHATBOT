// ===== chatboot — fonction serveur /api/verdict (Vercel) avec le modèle Jev =====
//
// Reçoit les réponses du visiteur et demande à Jev (TypeSafe), pour chacune,
// la probabilité qu'elle ait été écrite par une IA (question oui/non).
// Renvoie : { scores: [0..1, ...], model: "..." }
//
// Deux façons d'atteindre Jev :
//   1. Vercel AI Gateway (par défaut) : rien à configurer une fois le site déployé
//      sur Vercel (authentification OIDC automatique). Il faut seulement des crédits
//      AI Gateway sur le compte Vercel (onglet AI Gateway → Credits).
//      Facultatif : JEV_MODEL (par défaut "typesafe-ai/jev").
//      En local : `vercel env pull` (jeton OIDC) ou une variable AI_GATEWAY_API_KEY.
//   2. API TypeSafe directe : utilisée à la place si TYPESAFE_API_KEY est définie.
//      Facultatif : TYPESAFE_MODEL (par défaut "jev-latest"),
//      TYPESAFE_API_URL (par défaut "https://api.typesafe.ai/v1/systemone").
//
// Aucune clé n'est jamais envoyée au navigateur.
// Si Jev ne répond pas, la fonction répond 502 et chatboot utilise son analyse locale.

import { experimental_decide as decide, Experimental_DecisionRefusalError as RefusJev } from 'ai';

const MAX_REPONSES = 8;
const MAX_CARACTERES = 2000;
const DELAI_MS = 7000; // le navigateur abandonne à 9 s

const CONSIGNE = {
  fr: "La réponse a été écrite par une intelligence artificielle (modèle de langage) plutôt que tapée spontanément par un humain.",
  en: 'The answer was written by an AI language model rather than typed spontaneously by a human.',
};

const etat = (question, reponse) => `Question : ${question}\nRéponse du visiteur : ${reponse}`;
const borner = (p) => Math.min(1, Math.max(0, p));

/** Jev via Vercel AI Gateway (AI SDK). */
async function viaGateway(question, reponse, lang) {
  const model = process.env.JEV_MODEL || 'typesafe-ai/jev';
  try {
    const resultat = await decide({
      model,
      state: etat(question, reponse),
      questions: { ecrit_par_ia: { type: 'boolean', instructions: CONSIGNE[lang] } },
      maxRetries: 1,
      abortSignal: AbortSignal.timeout(DELAI_MS),
    });
    return { p: borner(resultat.answers.ecrit_par_ia.probability), model: resultat.response?.modelId || model };
  } catch (e) {
    // Si Jev refuse de juger cette réponse, on reste neutre au lieu de tout abandonner.
    if (RefusJev.isInstance(e)) return { p: 0.5, model };
    throw e;
  }
}

/** Jev via l'API TypeSafe directe (clé TYPESAFE_API_KEY). */
async function viaTypeSafe(question, reponse, lang) {
  const res = await fetch(process.env.TYPESAFE_API_URL || 'https://api.typesafe.ai/v1/systemone', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: 'Bearer ' + process.env.TYPESAFE_API_KEY,
    },
    body: JSON.stringify({
      model: process.env.TYPESAFE_MODEL || 'jev-latest',
      state: etat(question, reponse),
      questions: { ecrit_par_ia: { type: 'noul', instructions: CONSIGNE[lang] } },
    }),
    signal: AbortSignal.timeout(DELAI_MS),
  });
  if (!res.ok) throw new Error('Jev HTTP ' + res.status);
  const data = await res.json();
  const p = Number(data && data.answers && data.answers.ecrit_par_ia && data.answers.ecrit_par_ia.noul);
  if (Number.isNaN(p)) throw new Error('Réponse Jev invalide');
  return { p: borner(p), model: data.model };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ erreur: 'Utilisez POST' });
    return;
  }

  let corps;
  try {
    corps = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    res.status(400).json({ erreur: 'JSON invalide' });
    return;
  }
  const lang = corps.lang === 'en' ? 'en' : 'fr';
  const reponses = Array.isArray(corps.answers) ? corps.answers.slice(0, MAX_REPONSES) : [];
  if (!reponses.length) {
    res.status(400).json({ erreur: 'Aucune réponse à analyser' });
    return;
  }

  const demanderAJev = process.env.TYPESAFE_API_KEY ? viaTypeSafe : viaGateway;
  try {
    const resultats = await Promise.all(
      reponses.map((r) =>
        demanderAJev(String(r.question || '').slice(0, 300), String(r.text || '').slice(0, MAX_CARACTERES), lang)
      )
    );
    res.status(200).json({ scores: resultats.map((r) => r.p), model: resultats[0].model || 'jev' });
  } catch (e) {
    console.error('[chatboot] Jev indisponible :', e.message);
    res.status(502).json({ erreur: 'Jev indisponible' });
  }
}
