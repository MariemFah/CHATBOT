/**
 * Toutes les chaînes de l'interface, en français (par défaut) et en anglais.
 * Une valeur peut être un tableau : la variante est choisie avec params.variant.
 * Les paramètres s'écrivent {nom} dans les chaînes.
 */
export const translations = {
  fr: {
    app: {
      title: 'chatboot',
      tagline: 'To IA or not to BE',
      challenge: 'Nuit de l’Info · Deliwrapp & Co / CESI Lyon',
      status: {
        active: 'Détective actif',
        thinking: 'Réflexion en cours',
        closed: 'Enquête close',
      },
    },
    hero: {
      hello: 'Bonjour, je suis chatboot',
      subtitle:
        'Détective d’Intelligence Artificielle. Répondez à mes questions : je cherche à savoir si vous êtes humain… ou une IA.',
      watched: 'Indices surveillés',
      chips: {
        time: 'Temps de réponse',
        paste: 'Copier-coller',
        style: 'Style d’écriture',
        coherence: 'Cohérence',
      },
      disclaimer: 'Indices faibles uniquement : c’est un jeu, pas une preuve.',
    },
    profile: {
      role: 'Détective d’Intelligence Artificielle',
      traits: ['Observateur', 'Malicieux', 'Un brin ironique', 'Lucide sur ses doutes'],
      notebook: 'Carnet d’indices',
      empty: 'Aucun indice pour l’instant. Je vous observe…',
      suspicion: 'Soupçon actuel',
      noSuspicion: 'En attente de votre première réponse',
      leanAI: 'côté IA',
      leanHuman: 'côté humain',
    },
    progress: {
      title: 'Progression de l’enquête',
      answers: '{done} / {total} réponses',
      length: 'Nombre de questions',
      lengthHint: 'Modifiable avant la première réponse',
      done: 'Terminée',
      current: 'En cours',
      todo: 'À venir',
      question: 'Question {n}',
    },
    chat: {
      title: 'chatboot',
      status: 'Détective numérique · en ligne',
      thinking: 'chatboot réfléchit',
      placeholder: 'Écrivez votre réponse…',
      waitPlaceholder: 'Le détective réfléchit… vous pouvez déjà écrire.',
      closedPlaceholder: 'Enquête terminée. Recommencez pour une nouvelle partie.',
      hint: 'Entrée pour envoyer · Maj + Entrée pour aller à la ligne',
      send: 'Envoyer',
      questionLabel: 'Question {n}/{total}',
      followUpTag: 'relance écrite par Gemini',
      you: 'Vous',
      pastedTag: 'collé',
      seconds: '{s} s',
      log: 'Conversation avec le détective',
    },
    actions: {
      quit: 'Quitter l’interrogatoire',
      restart: 'Recommencer',
      showVerdict: 'Voir le verdict',
    },
    detective: {
      intro: [
        'Bonsoir. Je suis chatboot, détective d’intelligence artificielle. Je vais vous poser {total} questions. Répondez naturellement… ou du moins, essayez.',
        'Asseyez-vous, je vous prie. {total} questions, aucune bonne réponse, beaucoup d’indices. Je prends des notes.',
        'Bienvenue dans mon bureau. {total} questions pour savoir qui — ou quoi — se cache derrière votre clavier. On commence ?',
      ],
      closing: 'Merci. J’ai tout ce qu’il me faut. Je relis mes notes… ne bougez pas.',
      closingEarly:
        'Vous partez déjà ? Soit. Je rends mon verdict avec ce que j’ai — il sera moins fiable, je vous préviens.',
    },
    comments: {
      pasted: [
        'Tiens… cette réponse est apparue d’un coup. Copier-coller ? Je note, sans m’emballer.',
        'Un texte collé. Ça peut être une IA… ou juste quelqu’un de prévoyant. Hmm.',
      ],
      superhumanSpeed: [
        'Vous tapez plus vite que mon ombre. Impressionnant… ou suspect.',
        'Une telle vitesse de frappe ? Soit vous êtes pianiste, soit…',
      ],
      verbose: [
        'Quelle éloquence. Presque trop : les humains se fatiguent, d’habitude.',
        'Une réponse fleuve ! Je sors ma loupe… et mes lunettes de lecture.',
      ],
      structured: [
        'Des listes, une structure impeccable… vous rédigez un rapport ?',
        'Tiens, des puces. Peu d’humains rangent leurs souvenirs en liste.',
      ],
      formalPhrases: [
        '« Il est important de noter »… Vous parlez comme un manuel. Noté.',
        'Ce ton très formel me chatouille l’intuition.',
      ],
      aiAdmission: ['Vous venez d’écrire une phrase qu’un humain dit rarement. Je l’entoure en rouge.'],
      polished: ['Ponctuation parfaite, majuscules bien rangées. Soigné… peut-être trop.'],
      calculator: ['391, et en un éclair. Génie du calcul mental, ou circuits imprimés ?'],
      confession: ['Un aveu ? Voilà qui simplifie mon travail… à moins que ce soit un piège.'],
      slang: [
        'Ah, du langage familier ! Les machines ont encore du mal à être aussi naturelles.',
        'Cette décontraction sent l’humain… ou une IA très bien déguisée.',
      ],
      emoji: ['Un emoji. Signe d’émotion… ou de camouflage. Je note.'],
      casual: ['Réponse spontanée, sans fioritures. J’aime ça.'],
      expressive: ['Que d’enthousiasme ! Les lettres qui se répètent, c’est très… humain.'],
      terse: ['Court et direct. Les suspects pressés sont souvent bien humains.', 'Peu de mots. Vous vous méfiez de moi ?'],
      hesitation: ['Une hésitation… Les IA hésitent rarement à l’écrit. Intéressant.'],
      anecdote: ['Un détail personnel. Ce genre de souvenir est difficile à inventer.'],
      corrections: ['Je vous ai vu effacer et réécrire. Les ratures, c’est très humain.'],
      humanError: ['Hmm, ce n’est pas tout à fait le bon résultat… Une erreur bien humaine.'],
      deliberate: ['Vous avez pris votre temps. Réflexion… ou recherche ?'],
      neutral: [
        'Intéressant. Je ne conclus rien… pour l’instant.',
        'Je note. Continuons.',
        'Hmm. Rien de flagrant. Question suivante.',
      ],
    },
    questions: {
      morning: 'Racontez-moi votre journée d’aujourd’hui, avec un détail que personne n’aurait inventé.',
      food: 'Quel plat de votre enfance vous rend nostalgique, et pourquoi ?',
      rain: 'Décrivez l’odeur de la pluie à quelqu’un qui ne l’a jamais sentie.',
      mistake: 'Quelle est la dernière petite bêtise que vous avez faite ?',
      joke: 'Racontez-moi une blague. Une vraie, pas une blague de manuel.',
      pizza: 'Ananas sur la pizza : pour ou contre ? Défendez votre camp.',
      dream: 'Quel est le rêve le plus étrange dont vous vous souvenez ?',
      math: 'Combien font 17 × 23 ? Sans calculatrice… et dites-moi comment vous avez fait.',
      feeling: 'Comment vous sentez-vous, là, maintenant, en me parlant ?',
      tuesday: 'Si le mardi avait une couleur, laquelle serait-ce ? Justifiez.',
      neighborhood: 'Dites-moi une chose sur votre quartier qu’aucun moteur de recherche ne connaît.',
      areYouAI: 'Dernière question, soyons francs : êtes-vous une intelligence artificielle ?',
    },
    clues: {
      pasted: 'Réponse collée plutôt que tapée (indice faible)',
      superhumanSpeed: 'Vitesse de frappe inhabituellement élevée',
      verbose: 'Réponses très longues',
      structured: 'Mise en forme structurée (listes, puces)',
      formalPhrases: 'Formules typiques des textes générés',
      aiAdmission: 'Expression typique d’une IA (« en tant qu’IA »…)',
      polished: 'Rédaction très soignée',
      calculator: 'Calcul exact et instantané',
      confession: 'A affirmé être une IA',
      slang: 'Langage familier ou argot',
      emoji: 'Emojis ou émoticônes',
      casual: 'Écriture spontanée (minuscules, ponctuation libre)',
      expressive: 'Expressivité (lettres répétées, « !!! »)',
      terse: 'Réponses très courtes',
      hesitation: 'Hésitations (« euh », « bof »…)',
      anecdote: 'Détails personnels et souvenirs',
      corrections: 'Ratures et corrections pendant la saisie',
      humanError: 'Erreur de calcul bien humaine',
      deliberate: 'Long temps de réflexion',
    },
    contradictions: {
      pastedButCasual: 'Des réponses collées… mais au ton très familier.',
      deniesButMachineLike: 'Nie être une IA, alors que le style des autres réponses ressemble à du texte généré.',
      confessesButHuman: 'Affirme être une IA, alors que les autres réponses semblent très humaines. Une blague ?',
      inconsistentLength: 'Longueur des réponses très irrégulière.',
      mixedStyle: 'Style qui alterne entre spontané et très formel.',
    },
    verdict: {
      title: 'Verdict de l’enquête',
      case: 'Dossier n° {id}',
      labels: {
        HUMAN: 'HUMAIN',
        AI: 'INTELLIGENCE ARTIFICIELLE',
        UNCERTAIN: 'INCERTAIN',
      },
      suspicion: 'Suspicion IA',
      answered: '{n} réponse(s) analysée(s)',
      early: 'Interrogatoire écourté',
      avgTime: 'Temps moyen : {s} s',
      clues: 'Indices détectés',
      noClues: 'Aucun indice marquant.',
      contradictions: 'Contradictions',
      noContradictions: 'Aucune contradiction notable.',
      reasoning: 'Raisonnement du détective',
      reasoningText: {
        HUMAN:
          'Avec {score} % de suspicion, la balance penche vers l’humain. Les indices les plus parlants : {top}. Rien de décisif ne trahit une machine.',
        AI: 'Avec {score} % de suspicion, plusieurs signaux convergent vers un texte généré : {top}. Mais une plume soignée peut aussi tromper mon flair.',
        UNCERTAIN:
          'À {score} % de suspicion, les indices se contredisent ou restent trop faibles ({top}). Je préfère avouer mon doute plutôt que d’accuser à tort.',
        tooFew:
          'Avec seulement {n} réponse(s), je n’ai pas assez de matière. Même le meilleur détective a besoin d’indices.',
      },
      noTop: 'aucun indice marquant',
      ai: {
        title: 'Décision de l’IA',
        jev: 'Jev ({model}), le modèle de décision de TypeSafe AI, a jugé chaque réponse : probabilité qu’elle ait été écrite par une IA.',
        backup: 'Jev était indisponible : le juge de secours ({model}) a estimé la probabilité que chaque réponse ait été écrite par une IA.',
        answer: 'R{n}',
        mix: 'Suspicion finale = 60 % décision de l’IA + 40 % analyse du comportement (frappe, copier-coller, style).',
        offline: 'Juge IA injoignable : verdict calculé par l’analyse locale seule.',
        followUps: '{n} question(s) de relance écrite(s) par Gemini à partir de vos réponses.',
      },
      limits: 'Limites de l’analyse',
      limitsText:
        'Cette analyse est une estimation ludique. Le temps de réponse et le copier-coller sont des indices faibles : ils ne prouvent jamais qu’une personne utilise une IA. Un humain peut écrire comme une machine, et une IA peut imiter un humain.',
      restart: 'Nouvelle enquête',
      review: 'Relire l’interrogatoire',
    },
    errors: {
      empty: 'Une réponse vide ? Même un suspect silencieux en dit plus. Écrivez quelque chose.',
      tooLong: 'Réponse trop longue (2 000 caractères maximum).',
      backend: 'Serveur d’analyse injoignable : verdict calculé localement.',
    },
    lang: { label: 'Langue', fr: 'FR', en: 'EN' },
  },

  en: {
    app: {
      title: 'chatboot',
      tagline: 'To IA or not to BE',
      challenge: 'Nuit de l’Info · Deliwrapp & Co / CESI Lyon',
      status: {
        active: 'Detective on duty',
        thinking: 'Thinking',
        closed: 'Case closed',
      },
    },
    hero: {
      hello: 'Hi, I’m chatboot',
      subtitle:
        'Artificial Intelligence Detective. Answer my questions: I’m trying to find out whether you’re human… or an AI.',
      watched: 'Clues I’m watching',
      chips: {
        time: 'Response time',
        paste: 'Copy-paste',
        style: 'Writing style',
        coherence: 'Consistency',
      },
      disclaimer: 'Weak clues only: this is a game, not proof.',
    },
    profile: {
      role: 'Artificial Intelligence Detective',
      traits: ['Observant', 'Mischievous', 'A little ironic', 'Honest about doubts'],
      notebook: 'Clue notebook',
      empty: 'No clues yet. I’m watching you…',
      suspicion: 'Current suspicion',
      noSuspicion: 'Waiting for your first answer',
      leanAI: 'AI side',
      leanHuman: 'human side',
    },
    progress: {
      title: 'Investigation progress',
      answers: '{done} / {total} answers',
      length: 'Number of questions',
      lengthHint: 'Can be changed before your first answer',
      done: 'Done',
      current: 'Current',
      todo: 'Upcoming',
      question: 'Question {n}',
    },
    chat: {
      title: 'chatboot',
      status: 'Digital detective · online',
      thinking: 'chatboot is thinking',
      placeholder: 'Type your answer…',
      waitPlaceholder: 'The detective is thinking… you can start typing.',
      closedPlaceholder: 'Case closed. Restart for a new game.',
      hint: 'Enter to send · Shift + Enter for a new line',
      send: 'Send',
      questionLabel: 'Question {n}/{total}',
      followUpTag: 'follow-up by Gemini',
      you: 'You',
      pastedTag: 'pasted',
      seconds: '{s} s',
      log: 'Conversation with the detective',
    },
    actions: {
      quit: 'End the interrogation',
      restart: 'Restart',
      showVerdict: 'See the verdict',
    },
    detective: {
      intro: [
        'Good evening. I’m chatboot, artificial intelligence detective. I’ll ask you {total} questions. Answer naturally… or at least, try.',
        'Have a seat. {total} questions, no right answers, plenty of clues. I’m taking notes.',
        'Welcome to my office. {total} questions to find out who — or what — is behind your keyboard. Shall we?',
      ],
      closing: 'Thank you. I have everything I need. Reviewing my notes… don’t move.',
      closingEarly: 'Leaving already? Fine. I’ll give my verdict with what I have — it’ll be less reliable, I warn you.',
    },
    comments: {
      pasted: [
        'Well… that answer appeared all at once. Copy-paste? Noted, without jumping to conclusions.',
        'A pasted text. Could be an AI… or just someone well prepared. Hmm.',
      ],
      superhumanSpeed: [
        'You type faster than my shadow. Impressive… or suspicious.',
        'Such typing speed? Either you’re a pianist, or…',
      ],
      verbose: [
        'Such eloquence. Almost too much: humans usually get tired.',
        'A river of words! Let me get my magnifying glass… and my reading glasses.',
      ],
      structured: [
        'Lists, flawless structure… are you writing a report?',
        'Bullet points. Few humans store their memories as lists.',
      ],
      formalPhrases: [
        '“It is important to note”… You sound like a textbook. Noted.',
        'That very formal tone tickles my intuition.',
      ],
      aiAdmission: ['You just wrote something humans rarely say. I’m circling it in red.'],
      polished: ['Perfect punctuation, tidy capitals. Neat… maybe too neat.'],
      calculator: ['391, in a flash. Mental-math genius, or printed circuits?'],
      confession: ['A confession? That makes my job easier… unless it’s a trap.'],
      slang: [
        'Ah, casual slang! Machines still struggle to sound that natural.',
        'That relaxed tone smells human… or a very well disguised AI.',
      ],
      emoji: ['An emoji. A sign of emotion… or camouflage. Noted.'],
      casual: ['Spontaneous answer, no frills. I like it.'],
      expressive: ['So much enthusiasm! Repeated letters are very… human.'],
      terse: ['Short and direct. Suspects in a hurry are usually human.', 'Few words. Don’t you trust me?'],
      hesitation: ['A hesitation… AIs rarely hesitate in writing. Interesting.'],
      anecdote: ['A personal detail. That kind of memory is hard to make up.'],
      corrections: ['I saw you delete and rewrite. Crossing things out is very human.'],
      humanError: ['Hmm, that’s not quite the right result… A very human mistake.'],
      deliberate: ['You took your time. Thinking… or searching?'],
      neutral: ['Interesting. I conclude nothing… for now.', 'Noted. Let’s go on.', 'Hmm. Nothing obvious. Next question.'],
    },
    questions: {
      morning: 'Tell me about your day today, with a detail nobody would make up.',
      food: 'Which childhood dish makes you nostalgic, and why?',
      rain: 'Describe the smell of rain to someone who has never smelled it.',
      mistake: 'What’s the last silly little mistake you made?',
      joke: 'Tell me a joke. A real one, not a textbook one.',
      pizza: 'Pineapple on pizza: for or against? Defend your side.',
      dream: 'What’s the strangest dream you can remember?',
      math: 'What is 17 × 23? No calculator… and tell me how you did it.',
      feeling: 'How do you feel, right here, right now, talking to me?',
      tuesday: 'If Tuesday had a colour, what would it be? Explain.',
      neighborhood: 'Tell me something about your neighbourhood that no search engine knows.',
      areYouAI: 'Last question, let’s be honest: are you an artificial intelligence?',
    },
    clues: {
      pasted: 'Answer pasted rather than typed (weak clue)',
      superhumanSpeed: 'Unusually high typing speed',
      verbose: 'Very long answers',
      structured: 'Structured formatting (lists, bullets)',
      formalPhrases: 'Phrases typical of generated text',
      aiAdmission: 'Typical AI wording (“as an AI”…)',
      polished: 'Very polished writing',
      calculator: 'Exact and instant calculation',
      confession: 'Claimed to be an AI',
      slang: 'Casual language or slang',
      emoji: 'Emojis or emoticons',
      casual: 'Spontaneous writing (lowercase, loose punctuation)',
      expressive: 'Expressiveness (repeated letters, “!!!”)',
      terse: 'Very short answers',
      hesitation: 'Hesitations (“um”, “meh”…)',
      anecdote: 'Personal details and memories',
      corrections: 'Deletions and corrections while typing',
      humanError: 'A very human calculation mistake',
      deliberate: 'Long thinking time',
    },
    contradictions: {
      pastedButCasual: 'Pasted answers… yet with a very casual tone.',
      deniesButMachineLike: 'Denies being an AI, while the other answers read like generated text.',
      confessesButHuman: 'Claims to be an AI, while the other answers look very human. A joke?',
      inconsistentLength: 'Answer length varies wildly.',
      mixedStyle: 'Style switches between spontaneous and very formal.',
    },
    verdict: {
      title: 'Investigation verdict',
      case: 'Case file #{id}',
      labels: {
        HUMAN: 'HUMAN',
        AI: 'ARTIFICIAL INTELLIGENCE',
        UNCERTAIN: 'UNCERTAIN',
      },
      suspicion: 'AI suspicion',
      answered: '{n} answer(s) analysed',
      early: 'Interrogation cut short',
      avgTime: 'Average time: {s} s',
      clues: 'Clues found',
      noClues: 'No notable clues.',
      contradictions: 'Contradictions',
      noContradictions: 'No notable contradictions.',
      reasoning: 'The detective’s reasoning',
      reasoningText: {
        HUMAN:
          'At {score}% suspicion, the scales tip towards human. Most telling clues: {top}. Nothing decisive gives away a machine.',
        AI: 'At {score}% suspicion, several signals point to generated text: {top}. But careful writing can also fool my instincts.',
        UNCERTAIN:
          'At {score}% suspicion, the clues contradict each other or are too weak ({top}). I’d rather admit doubt than accuse wrongly.',
        tooFew: 'With only {n} answer(s), I don’t have enough material. Even the best detective needs clues.',
      },
      noTop: 'no notable clue',
      ai: {
        title: 'AI decision',
        jev: 'Jev ({model}), TypeSafe AI’s decision model, judged each answer: probability that it was written by an AI.',
        backup: 'Jev was unavailable: the backup judge ({model}) estimated the probability that each answer was written by an AI.',
        answer: 'A{n}',
        mix: 'Final suspicion = 60% AI decision + 40% behaviour analysis (typing, copy-paste, style).',
        offline: 'AI judge unreachable: verdict computed by the local analysis only.',
        followUps: '{n} follow-up question(s) written by Gemini from your answers.',
      },
      limits: 'Limits of this analysis',
      limitsText:
        'This analysis is a playful estimate. Response time and copy-paste are weak clues: they never prove that someone is using an AI. A human can write like a machine, and an AI can imitate a human.',
      restart: 'New investigation',
      review: 'Review the interrogation',
    },
    errors: {
      empty: 'An empty answer? Even a silent suspect says more. Write something.',
      tooLong: 'Answer too long (2,000 characters max).',
      backend: 'Analysis server unreachable: verdict computed locally.',
    },
    lang: { label: 'Language', fr: 'FR', en: 'EN' },
  },
};

export const SUPPORTED_LANGS = ['fr', 'en'];
export const DEFAULT_LANG = 'fr';

function lookup(lang, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), translations[lang]);
}

/** Traduit une clé ("verdict.labels.AI") avec interpolation de {params}. */
export function translate(lang, key, params = {}) {
  let value = lookup(lang, key);
  if (value === undefined) value = lookup(DEFAULT_LANG, key);
  if (value === undefined) return key;
  if (Array.isArray(value)) {
    if (!params.asArray) value = value[Math.abs(params.variant ?? 0) % value.length];
    else return value;
  }
  if (typeof value !== 'string') return value;
  return value.replace(/\{(\w+)\}/g, (match, name) => (params[name] !== undefined ? String(params[name]) : match));
}
