// ===== chatboot — fonction serveur /api/verdict (Vercel) avec le modèle Jev =====
//
// Reçoit les réponses du visiteur et demande à Jev (TypeSafe), pour chacune,
// la probabilité qu'elle ait été écrite par une IA (question de type « noul »).
// Renvoie : { scores: [0..1, ...], model: "jev-..." }
//
// Configuration sur Vercel (Settings → Environment Variables) :
//   TYPESAFE_API_KEY = votre clé Jev (console.typesafe.ai/keys)       — obligatoire
//   TYPESAFE_MODEL   = facultatif, par défaut "jev-latest"
//   TYPESAFE_API_URL = facultatif, par défaut "https://api.typesafe.ai/v1/systemone"
//
// La clé reste ici, côté serveur : elle n'est jamais envoyée au navigateur.
// Sans clé, la fonction répond 503 et chatboot utilise son analyse locale.

const MAX_REPONSES = 8;
const MAX_CARACTERES = 2000;

const CONSIGNE = {
  fr: "La réponse a été écrite par une intelligence artificielle (modèle de langage) plutôt que tapée spontanément par un humain.",
  en: 'The answer was written by an AI language model rather than typed spontaneously by a human.',
};

async function demanderAJev(question, reponse, lang) {
  const res = await fetch(process.env.TYPESAFE_API_URL || 'https://api.typesafe.ai/v1/systemone', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: 'Bearer ' + process.env.TYPESAFE_API_KEY,
    },
    body: JSON.stringify({
      model: process.env.TYPESAFE_MODEL || 'jev-latest',
      state: `Question : ${question}\nRéponse du visiteur : ${reponse}`,
      questions: { ecrit_par_ia: { type: 'noul', instructions: CONSIGNE[lang] } },
    }),
  });
  if (!res.ok) throw new Error('Jev HTTP ' + res.status);
  const data = await res.json();
  const p = Number(data && data.answers && data.answers.ecrit_par_ia && data.answers.ecrit_par_ia.noul);
  if (Number.isNaN(p)) throw new Error('Réponse Jev invalide');
  return { p: Math.min(1, Math.max(0, p)), model: data.model };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ erreur: 'Utilisez POST' });
    return;
  }
  if (!process.env.TYPESAFE_API_KEY) {
    res.status(503).json({ erreur: 'Clé Jev (TYPESAFE_API_KEY) non configurée' });
    return;
  }

  const corps = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const lang = corps.lang === 'en' ? 'en' : 'fr';
  const reponses = Array.isArray(corps.answers) ? corps.answers.slice(0, MAX_REPONSES) : [];
  if (!reponses.length) {
    res.status(400).json({ erreur: 'Aucune réponse à analyser' });
    return;
  }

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
