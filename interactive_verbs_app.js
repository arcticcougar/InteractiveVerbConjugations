"use strict";

const STATE_KEY = "ivc_state_v1";
const PRACTICE_PLAYER_KEY = "ivc_practice_player_v1";
const FLASHCARD_STORAGE_KEY = "ivc_flashcards_v1";
const FLASHCARD_PASSCODE_SESSION_PREFIX = "ivc_flashcard_passcode_v1:";
const FLASHCARD_SESSION_TOKEN_PREFIX = "ivc_flashcard_session_v1:";
const BACKUP_VERSION = 1;

function initialInfinitiveKey(verb) {
  return window.IVC_TEXT.normalizeSearchText(verb?.infinitive || "");
}

const BASE_SOURCE_DATA = window.VERB_DATA || [];
const SUPPLEMENTAL_SOURCE_DATA = (window.SUPPLEMENTAL_VERBS || [])
  .filter(verb => {
    const key = initialInfinitiveKey(verb);
    return key && !BASE_SOURCE_DATA.some(baseVerb => initialInfinitiveKey(baseVerb) === key);
  });
const BASE_DATA = [...BASE_SOURCE_DATA, ...SUPPLEMENTAL_SOURCE_DATA];
const TENSE_SELECTION_ALL_KEYS = [
  "gerund", "participle",
  "1", "2", "3", "4", "5", "6", "7",
  "8", "9", "10", "11", "12", "13", "14",
  "imperative"
];
const PRACTICE_DEFAULT_TENSE_KEYS = ["gerund", "participle", "1", "3", "4"];
const DEFAULT_BEGINNER_TENSE_KEYS = [...PRACTICE_DEFAULT_TENSE_KEYS];
const LEGACY_BEGINNER_TENSE_KEYS = [
  "gerund", "participle", "1", "2", "3", "4", "5", "imperative"
];
const INTERMEDIATE_TENSE_KEYS = [
  "gerund", "participle",
  "1", "2", "3", "4", "5", "6", "8",
  "imperative"
];
const PRACTICE_PLAYER_PRESETS = ["Mike", "Scott", "Travis"];
const PRACTICE_CHALLENGE_PROGRAM = window.PRACTICE_CHALLENGES || null;
const LEADERBOARD_TENSE_DISPLAY_ORDER = [
  "1", "gerund", "participle", "3", "4", "2", "imperative",
  "5", "6", "7", "8", "9", "10", "11", "12", "13", "14"
];
const LEADERBOARD_TENSE_SHORT_LABELS = {
  gerund: "Ger.",
  participle: "Part.",
  imperative: "Imp."
};
const TENSE_SELECTION_LABELS = {
  gerund: "Gerund",
  participle: "Past participle",
  "1": "1 Present indicative",
  "2": "2 Imperfect indicative",
  "3": "3 Preterite",
  "4": "4 Future",
  "5": "5 Conditional",
  "6": "6 Present subjunctive",
  "7": "7 Imperfect subjunctive",
  "8": "8 Present perfect",
  "9": "9 Pluperfect indicative",
  "10": "10 Preterite anterior",
  "11": "11 Future perfect",
  "12": "12 Conditional perfect",
  "13": "13 Perfect subjunctive",
  "14": "14 Pluperfect subjunctive",
  imperative: "Imperative"
};
const PRACTICE_TENSE_INTRO_HELP = {
  gerund: "-ing form: hablando = speaking; often used with estar, as in estoy hablando.",
  participle: "spoken/eaten/lived form: used with haber, as in he hablado, and sometimes as an adjective.",
  "1": "Present: I speak, I do speak, or I am speaking.",
  "2": "Imperfect: I was speaking or I used to speak; useful for background and repeated past actions.",
  "3": "Preterite: I spoke or I did speak; useful for completed past actions.",
  "4": "Future: I will speak.",
  "5": "Conditional: I would speak; useful for polite requests and hypothetical ideas.",
  "6": "Present subjunctive: that I speak or that I may speak; common after wishes, doubt, need, and emotion.",
  "7": "Imperfect subjunctive: that I spoke or were to speak; used for past or hypothetical subjunctive ideas.",
  "8": "Present perfect: I have spoken; built with haber plus the past participle.",
  "9": "Pluperfect: I had spoken; something had already happened before another past moment.",
  "10": "Preterite anterior: I had spoken; a rare literary form after expressions such as 'as soon as'.",
  "11": "Future perfect: I will have spoken.",
  "12": "Conditional perfect: I would have spoken.",
  "13": "Perfect subjunctive: that I have spoken; subjunctive haber plus the past participle.",
  "14": "Pluperfect subjunctive: that I had spoken or would have spoken, often in if-style sentences.",
  imperative: "Command forms: speak, don't speak, let's speak."
};
const DEFAULT_STATE = {
  version: 1,
  custom_verbs: [],
  drafts: {},
  check_results: {},
  pending_queue: [],
  snapshots: [],
  ui: {
    selected_verb_key: null,
    search_text: "",
    pattern_filter: "all",
    tag_filter: "all",
    enabled_tense_keys: [...DEFAULT_BEGINNER_TENSE_KEYS]
  },
  seed_imported: {
    slang12: false
  }
};

const SLANG_STARTER_12 = [
  { infinitive: "ligar", meaning_en: "to hook up / flirt / score", model: "hablar" },
  { infinitive: "joder", meaning_en: "to screw / fuck / annoy", model: "comer" },
  { infinitive: "follar", meaning_en: "to fuck / have sex", model: "contar" },
  { infinitive: "costar", meaning_en: "to cost / be hard", model: "contar" },
  { infinitive: "calentar", meaning_en: "to turn on / heat up", model: "pensar" },
  { infinitive: "elegir", meaning_en: "to choose / pick", model: "pedir" },
  { infinitive: "empezar", meaning_en: "to start", model: "empezar" },
  { infinitive: "pirarse", meaning_en: "to split / take off", model: "hablar" },
  { infinitive: "largarse", meaning_en: "to get out / leave", model: "hablar" },
  { infinitive: "poner", meaning_en: "to put / post", model: "poner" },
  { infinitive: "salir", meaning_en: "to leave / go out", model: "salir" },
  { infinitive: "decir", meaning_en: "to say / tell", model: "decir" }
];

const ESSENTIAL_55_VERB_KEYS = new Set([
  "acabar", "andar", "aprender", "caer", "caerse", "cantar", "comenzar", "comer",
  "comprar", "conducir", "conocer", "construir", "contar", "creer", "dar", "deber",
  "decir", "dormir", "entrar", "escribir", "estar", "estudiar", "gustar", "haber",
  "hablar", "hacer", "ir", "irse", "leer", "llamar", "llamarse", "llevar", "mirar",
  "mirarse", "oir", "pagar", "pensar", "perder", "poder", "poner", "ponerse",
  "quedarse", "querer", "saber", "salir", "sentir", "sentirse", "ser", "tener",
  "tomar", "traer", "venir", "ver", "vivir", "volver"
]);

const ENDING_EXAMPLE_SPECS = [
  {
    id: 9001,
    infinitive: "-ar",
    meaning_en: "regular -ar endings only",
    model: "hablar",
    stem: "habl",
    pattern_note: "Regular -ar verb ending example"
  },
  {
    id: 9002,
    infinitive: "-er",
    meaning_en: "regular -er endings only",
    model: "comer",
    stem: "com",
    pattern_note: "Regular -er verb ending example"
  },
  {
    id: 9003,
    infinitive: "-ir",
    meaning_en: "regular -ir endings only",
    model: "vivir",
    stem: "viv",
    pattern_note: "Regular -ir verb ending example"
  }
];

const REGULAR_PATTERN_MODEL_INFINITIVES = {
  ar: { plain: "hablar", reflexive: "llamarse" },
  er: { plain: "comer", reflexive: "atreverse" },
  ir: { plain: "vivir", reflexive: "aburrirse" }
};

const PRONOUNS = {
  "1-sg": "yo",
  "2-sg": "tú",
  "3-sg": "él",
  "1-pl": "nosotros",
  "2-pl": "vosotros",
  "3-pl": "ellos"
};

const IMPERATIVE_META = {
  yo: { person: "1", number: "sg", label: "yo" },
  tu: { person: "2", number: "sg", label: "tú" },
  usted: { person: "3", number: "sg", label: "usted" },
  nosotros: { person: "1", number: "pl", label: "nosotros" },
  vosotros: { person: "2", number: "pl", label: "vosotros" },
  ustedes: { person: "3", number: "pl", label: "ustedes" }
};

const TENSE_HINTS = {
  "1": "Used for <strong>now</strong> and general truths (present).",
  "2": "Used for <strong>ongoing/habitual past</strong> or descriptions (imperfect).",
  "3": "Used for <strong>completed past actions</strong> (preterite).",
  "4": "Used for <strong>future</strong> statements and predictions.",
  "5": "Often used for <strong>would</strong> / hypothetical situations (conditional).",
  "6": "Used for <strong>present subjunctive</strong>: doubt, desire, recommendations.",
  "7": "Used for <strong>imperfect subjunctive</strong>: past hypotheticals, reported speech.",
  "8": "Present perfect: <strong>have + past participle</strong> (recent/connected past).",
  "9": "Past perfect: <strong>had + past participle</strong> (earlier past).",
  "10": "Preterite anterior: rare/literary; <strong>had (immediately) done</strong>.",
  "11": "Future perfect: <strong>will have + past participle</strong>.",
  "12": "Conditional perfect: <strong>would have + past participle</strong>.",
  "13": "Perfect subjunctive: <strong>have + past participle</strong> in subjunctive contexts.",
  "14": "Pluperfect subjunctive: <strong>had + past participle</strong> in subjunctive contexts."
};

const TENSE_HELP_CONTENT = {
  gerund: {
    title: "Gerund (gerundio)",
    usage: [
      "Use with estar for actions in progress (estoy hablando).",
      "Also used for manner/by + ing ideas (trabajando, se gana dinero)."
    ],
    build: "-ar -> -ando; -er / -ir -> -iendo. Common irregulars include yendo, diciendo, durmiendo.",
    cue: "In Spanish, this form is not used as a noun subject the way English gerunds are.",
    source: "501 Spanish Verbs, Sec. 1.1 to 1.4"
  },
  participle: {
    title: "Past participle",
    usage: [
      "Build all compound tenses with haber + past participle.",
      "Also used as an adjective in many contexts."
    ],
    build: "-ar -> -ado; -er / -ir -> -ido, with many common irregular participles.",
    cue: "Match this form exactly in compound tenses (especially accents).",
    source: "501 Spanish Verbs, Sec. 1.5 to 1.7"
  },
  imperative: {
    title: "Imperative (command mood)",
    usage: [
      "Used to give commands/instructions.",
      "No first-person singular command form in standard usage (yo is --).",
      "Negative familiar commands use subjunctive forms."
    ],
    build: "Affirmative tu often uses the 3rd-person present form; usted/ustedes/nosotros commands are subjunctive based.",
    cue: "Focus on positive/negative pairs, especially tu and vosotros.",
    source: "501 Spanish Verbs, Sec. 6.3"
  },
  "1": {
    title: "1 - Presente de indicativo",
    usage: [
      "Current actions or states.",
      "Habitual actions and general truths.",
      "Can express near future and vivid present narration."
    ],
    build: "Stem + present endings (-ar: o/as/a/amos/ais/an; -er/-ir: o/es/e/emos|imos/eis|is/en).",
    cue: "Core everyday tense: now, habits, facts.",
    source: "501 Spanish Verbs, Sec. 6.1 (Tense 1)"
  },
  "2": {
    title: "2 - Imperfecto de indicativo",
    usage: [
      "Ongoing/background past actions.",
      "Habitual past actions (used to).",
      "Past descriptions and past conditions."
    ],
    build: "-ar: aba/abas/aba/abamos/abais/aban; -er/-ir: ia/ias/ia/iamos/iais/ian.",
    cue: "Unfinished or descriptive past context.",
    source: "501 Spanish Verbs, Sec. 6.1 (Tense 2)"
  },
  "3": {
    title: "3 - Preterito",
    usage: [
      "Completed actions at a definite point in the past.",
      "Event sequencing in narration."
    ],
    build: "-ar: e/aste/o/amos/asteis/aron; -er/-ir: i/iste/io/imos/isteis/ieron.",
    cue: "Finished past events.",
    source: "501 Spanish Verbs, Sec. 6.1 (Tense 3)"
  },
  "4": {
    title: "4 - Futuro",
    usage: [
      "Future actions/states.",
      "Also used for present conjecture/probability."
    ],
    build: "Add endings to full infinitive: e/as/a/emos/eis/an.",
    cue: "Future timeline or probability right now.",
    source: "501 Spanish Verbs, Sec. 6.1 (Tense 4)"
  },
  "5": {
    title: "5 - Potencial simple (conditional)",
    usage: [
      "Would + verb in hypothetical conditions.",
      "Courtesy/polite requests (me gustaria...).",
      "Reported speech from a past frame."
    ],
    build: "Add to infinitive: ia/ias/ia/iamos/iais/ian.",
    cue: "Would happen if something else were possible.",
    source: "501 Spanish Verbs, Sec. 6.1 (Tense 5)"
  },
  "6": {
    title: "6 - Presente de subjuntivo",
    usage: [
      "After triggers of wish, doubt, emotion, request, purpose, etc.",
      "Command forms for usted/ustedes and negative familiar commands.",
      "Also used for nosotros command forms."
    ],
    build: "From yo present stem: -ar verbs take e-series; -er/-ir verbs take a-series endings.",
    cue: "Triggered mood, not a standalone time tense.",
    source: "501 Spanish Verbs, Sec. 6.1 (Tense 6)"
  },
  "7": {
    title: "7 - Imperfecto de subjuntivo",
    usage: [
      "Same subjunctive triggers as tense 6, but in past/hypothetical frames.",
      "Common after verbs in imperfect, preterite, conditional, pluperfect."
    ],
    build: "From 3rd-person plural preterite minus -ron + ra-series or se-series endings.",
    cue: "Past-subjunctive environment.",
    source: "501 Spanish Verbs, Sec. 6.1 (Tense 7)"
  },
  "8": {
    title: "8 - Perfecto de indicativo",
    usage: [
      "Past action with present relevance.",
      "No specific finished time reference."
    ],
    build: "Present indicative of haber + past participle.",
    cue: "have + participle meaning.",
    source: "501 Spanish Verbs, Sec. 6.2 (Tense 8)"
  },
  "9": {
    title: "9 - Pluscuamperfecto de indicativo",
    usage: [
      "Action that happened before another past action.",
      "Often paired with a preterite event."
    ],
    build: "Imperfect indicative of haber + past participle.",
    cue: "had + participle (earlier past).",
    source: "501 Spanish Verbs, Sec. 6.2 (Tense 9)"
  },
  "10": {
    title: "10 - Preterito anterior",
    usage: [
      "Literary/formal past-before-past relation.",
      "Rare in spoken modern Spanish."
    ],
    build: "Preterite of haber + past participle.",
    cue: "Usually replaced by tense 9 in speech.",
    source: "501 Spanish Verbs, Sec. 6.2 (Tense 10)"
  },
  "11": {
    title: "11 - Futuro perfecto",
    usage: [
      "Action completed before another future action.",
      "Can express conjecture about a recent past event."
    ],
    build: "Future of haber + past participle.",
    cue: "will have + participle.",
    source: "501 Spanish Verbs, Sec. 6.2 (Tense 11)"
  },
  "12": {
    title: "12 - Potencial compuesto",
    usage: [
      "Would have + participle in counterfactual past conditions.",
      "Can mark conjecture/probability in a past frame."
    ],
    build: "Conditional of haber + past participle.",
    cue: "would have + participle.",
    source: "501 Spanish Verbs, Sec. 6.2 (Tense 12)"
  },
  "13": {
    title: "13 - Perfecto de subjuntivo",
    usage: [
      "Subjunctive context where the dependent action is already completed.",
      "Common after present/future main-clause triggers."
    ],
    build: "Present subjunctive of haber + past participle.",
    cue: "Subjunctive trigger + completed action.",
    source: "501 Spanish Verbs, Sec. 6.2 (Tense 13)"
  },
  "14": {
    title: "14 - Pluscuamperfecto de subjuntivo",
    usage: [
      "Past-subjunctive context with completed prior action.",
      "Often tied to past main clauses and hypotheticals."
    ],
    build: "Imperfect subjunctive of haber + past participle.",
    cue: "Subjunctive equivalent of had + participle.",
    source: "501 Spanish Verbs, Sec. 6.2 (Tense 14)"
  }
};

const TENSE_HELP_DETAILS = {
  gerund: {
    english_map: [
      "Closest to English present participle in progressive forms: am/is/are + -ing.",
      "Not used as a noun-subject the same way English gerunds are."
    ],
    examples: [
      "Estoy estudiando. - I am studying.",
      "Trabajando, se aprende. - By working, one learns."
    ],
    pitfalls: [
      "Use infinitive for subject ideas: Leer es util (not Leyendo es util)."
    ]
  },
  participle: {
    english_map: [
      "Matches English past participle in have + participle structures.",
      "Also behaves like an adjective in Spanish."
    ],
    examples: [
      "He hablado. - I have spoken.",
      "La puerta esta abierta. - The door is open."
    ],
    pitfalls: [
      "Do not mix gerund and participle: use he comido, not he comiendo."
    ]
  },
  imperative: {
    english_map: [
      "Maps to direct commands in English: Speak!, Do not speak!, Let us speak!",
      "Spanish command system is person-specific (tu, usted, nosotros, vosotros, ustedes)."
    ],
    examples: [
      "Habla. - Speak. / No hables. - Do not speak.",
      "Hable usted. - Please speak. / Hablemos. - Let us speak."
    ],
    pitfalls: [
      "There is no standard yo command form.",
      "Negative familiar commands use subjunctive forms."
    ]
  },
  "1": {
    english_map: [
      "Usually English simple present: I speak, you work.",
      "Can also map to do-support emphasis: I do speak."
    ],
    examples: [
      "Hablo espanol. - I speak Spanish.",
      "Llego manana. - I arrive tomorrow."
    ],
    pitfalls: [
      "Do not force progressive for all present actions."
    ]
  },
  "2": {
    english_map: [
      "Maps to was/were + -ing and used to/would for past habits.",
      "Often used for background, description, and ongoing past context."
    ],
    examples: [
      "Estudiaba cuando llamaste. - I was studying when you called.",
      "De nino, jugaba aqui. - As a child, I used to play here."
    ],
    pitfalls: [
      "Use preterite (3) for single completed events."
    ]
  },
  "3": {
    english_map: [
      "Maps to English simple past: I spoke, we arrived.",
      "Also covers did + verb emphasis."
    ],
    examples: [
      "Ayer termine. - Yesterday I finished.",
      "Salio, tomo el bus y llego tarde. - He left, took the bus, and arrived late."
    ],
    pitfalls: [
      "Do not use for background descriptions; use imperfect (2)."
    ]
  },
  "4": {
    english_map: [
      "Maps to will + verb for future statements.",
      "Also used for present conjecture: must/probably."
    ],
    examples: [
      "Mañana viajare. - Tomorrow I will travel.",
      "Sera tarde. - It is probably late."
    ],
    pitfalls: [
      "After si (if), Spanish does not use future in the if-clause."
    ]
  },
  "5": {
    english_map: [
      "Maps to would + verb for hypothetical outcomes.",
      "Also used for polite requests: I would like..."
    ],
    examples: [
      "Iria si tuviera tiempo. - I would go if I had time.",
      "Me gustaria ayudar. - I would like to help."
    ],
    pitfalls: [
      "If-clause usually takes imperfect subjunctive, not conditional."
    ]
  },
  "6": {
    english_map: [
      "Often English uses normal present forms where Spanish requires subjunctive.",
      "Common after expressions of desire, doubt, emotion, and purpose."
    ],
    examples: [
      "Quiero que vengas. - I want you to come.",
      "No creo que sea facil. - I do not think it is easy."
    ],
    pitfalls: [
      "Watch trigger words; this mood is trigger-driven, not time-driven."
    ]
  },
  "7": {
    english_map: [
      "Often maps to English past-subjunctive style in hypotheticals (if I were...).",
      "Also appears in reported/desire clauses with a past main verb."
    ],
    examples: [
      "Si tuviera dinero, viajaria. - If I had money, I would travel.",
      "Insisti en que viniera. - I insisted that he come."
    ],
    pitfalls: [
      "Choose between -ra and -se forms consistently in study practice."
    ]
  },
  "8": {
    english_map: [
      "Maps to have/has + participle for recent or relevant past actions.",
      "Typically not tied to a closed finished time marker."
    ],
    examples: [
      "He terminado. - I have finished.",
      "Hemos visto esa pelicula. - We have seen that movie."
    ],
    pitfalls: [
      "In many contexts with clear finished time, preterite may be preferred."
    ]
  },
  "9": {
    english_map: [
      "Maps directly to had + participle.",
      "Expresses an event that happened before another past event."
    ],
    examples: [
      "Cuando llegue, ya habia salido. - When I arrived, he had already left.",
      "No lo habia visto antes. - I had not seen it before."
    ],
    pitfalls: [
      "Keep event order clear: earlier action in 9, later action often in 3."
    ]
  },
  "10": {
    english_map: [
      "Also maps to had + participle, but literary/formal register.",
      "Mostly appears after time connectors in formal writing."
    ],
    examples: [
      "Apenas hubo llegado, salio. - As soon as he had arrived, he left.",
      "Despues que hubo hablado, se fue. - After he had spoken, he went away."
    ],
    pitfalls: [
      "In normal speech, tense 9 usually replaces tense 10."
    ]
  },
  "11": {
    english_map: [
      "Maps to will have + participle for completed future-before-future actions.",
      "Can also express present speculation about past completion."
    ],
    examples: [
      "Para manana habre terminado. - By tomorrow I will have finished.",
      "Habra llegado ya. - He must have arrived already."
    ],
    pitfalls: [
      "Do not confuse with simple future when completion is not implied."
    ]
  },
  "12": {
    english_map: [
      "Maps to would have + participle for unreal past results.",
      "Also used for probability/conjecture in past contexts."
    ],
    examples: [
      "Habria ido si hubiera podido. - I would have gone if I had been able.",
      "Habria sido tarde cuando salieron. - It must have been late when they left."
    ],
    pitfalls: [
      "Pair with pluperfect subjunctive in the if-clause for counterfactual past."
    ]
  },
  "13": {
    english_map: [
      "Usually appears as have + participle inside a subjunctive-trigger clause.",
      "English may not visibly mark subjunctive even when Spanish does."
    ],
    examples: [
      "Dudo que haya llegado. - I doubt that he has arrived.",
      "Me alegra que hayas venido. - I am glad that you have come."
    ],
    pitfalls: [
      "Use when completion is already achieved within a present/future trigger frame."
    ]
  },
  "14": {
    english_map: [
      "Subjunctive counterpart of had + participle in past-trigger environments.",
      "Common in unreal past conditions and reported emotional judgments."
    ],
    examples: [
      "Si hubiera sabido, habria ido. - If I had known, I would have gone.",
      "No creia que hubieran llegado. - I did not think they had arrived."
    ],
    pitfalls: [
      "Keep clause logic consistent: past trigger + completed prior action."
    ]
  }
};

TENSE_HELP_CONTENT["1"].build = "Stem + present endings (-ar: o/as/a/amos/\u00e1is/an; -er/-ir: o/es/e/emos|imos/\u00e9is|\u00eds/en).";
TENSE_HELP_CONTENT["2"].build = "-ar: aba/abas/aba/\u00e1bamos/abais/aban; -er/-ir: \u00eda/\u00edas/\u00eda/\u00edamos/\u00edais/\u00edan.";
TENSE_HELP_CONTENT["3"].title = "3 - Pret\u00e9rito";
TENSE_HELP_CONTENT["3"].build = "-ar: \u00e9/aste/\u00f3/amos/asteis/aron; -er/-ir: \u00ed/iste/i\u00f3/imos/isteis/ieron.";
TENSE_HELP_CONTENT["4"].build = "Add endings to full infinitive: \u00e9/\u00e1s/\u00e1/emos/\u00e9is/\u00e1n.";
TENSE_HELP_CONTENT["5"].usage[1] = "Courtesy/polite requests (me gustar\u00eda...).";
TENSE_HELP_CONTENT["5"].build = "Add to infinitive: \u00eda/\u00edas/\u00eda/\u00edamos/\u00edais/\u00edan.";
TENSE_HELP_CONTENT["10"].title = "10 - Pret\u00e9rito anterior";

TENSE_HELP_DETAILS.gerund.pitfalls = [
  "Use infinitive for subject ideas: Leer es \u00fatil (not Leyendo es \u00fatil)."
];
TENSE_HELP_DETAILS.participle.examples = [
  "He hablado. - I have spoken.",
  "La puerta est\u00e1 abierta. - The door is open."
];
TENSE_HELP_DETAILS["1"].examples = [
  "Hablo espa\u00f1ol. - I speak Spanish.",
  "Llego ma\u00f1ana. - I am arriving tomorrow."
];
TENSE_HELP_DETAILS["2"].examples = [
  "Estudiaba cuando llamaste. - I was studying when you called.",
  "De ni\u00f1o, jugaba aqu\u00ed. - As a child, I used to play here."
];
TENSE_HELP_DETAILS["3"].examples = [
  "Ayer termin\u00e9. - Yesterday I finished.",
  "Sali\u00f3, tom\u00f3 el bus y lleg\u00f3 tarde. - He left, took the bus, and arrived late."
];
TENSE_HELP_DETAILS["4"].examples = [
  "Ma\u00f1ana viajar\u00e9. - Tomorrow I will travel.",
  "Ser\u00e1 tarde. - It is probably late."
];
TENSE_HELP_DETAILS["5"].examples = [
  "Ir\u00eda si tuviera tiempo. - I would go if I had time.",
  "Me gustar\u00eda ayudar. - I would like to help."
];
TENSE_HELP_DETAILS["6"].examples = [
  "Quiero que vengas. - I want you to come.",
  "No creo que sea f\u00e1cil. - I do not think it is easy."
];
TENSE_HELP_DETAILS["7"].examples = [
  "Si tuviera dinero, viajar\u00eda. - If I had money, I would travel.",
  "Insist\u00ed en que viniera. - I insisted that he come."
];
TENSE_HELP_DETAILS["8"].examples = [
  "He terminado. - I have finished.",
  "Hemos visto esa pel\u00edcula. - We have seen that movie."
];
TENSE_HELP_DETAILS["9"].examples = [
  "Cuando llegu\u00e9, ya hab\u00eda salido. - When I arrived, he had already left.",
  "No lo hab\u00eda visto antes. - I had not seen it before."
];
TENSE_HELP_DETAILS["10"].examples = [
  "Apenas hubo llegado, sali\u00f3. - As soon as he had arrived, he left.",
  "Despu\u00e9s que hubo hablado, se fue. - After he had spoken, he went away."
];
TENSE_HELP_DETAILS["11"].examples = [
  "Para ma\u00f1ana habr\u00e9 terminado. - By tomorrow I will have finished.",
  "Habr\u00e1 llegado ya. - He must have arrived already."
];
TENSE_HELP_DETAILS["12"].examples = [
  "Habr\u00eda ido si hubiera podido. - I would have gone if I had been able.",
  "Habr\u00eda sido tarde cuando salieron. - It must have been late when they left."
];
TENSE_HELP_DETAILS["14"].examples = [
  "Si hubiera sabido, habr\u00eda ido. - If I had known, I would have gone.",
  "No cre\u00eda que hubieran llegado. - I did not think they had arrived."
];

const CORE_NOTES_OVERRIDES_BASE = {
  1: {
    related: [
      "abatidamente - dejectedly; batir - to beat, strike",
      "el abatimiento - abasement, depression, discouragement; batir palmas - to applaud, clap",
      "abatir el ánimo - to feel discouraged, low in spirit; abatido, abatida - dejected"
    ]
  },
  2: {
    related: [
      "abrasadamente - ardently, fervently; abrasarse vivo - to burn with passion",
      "abrasado, abrasada - burning",
      "abrasarse de amor - to be passionately in love; el abrasamiento - burning, excessive passion",
      "abrasarse en deseos - to become full of desire"
    ]
  },
  3: {
    pattern_notes: ["Regular -ar verb endings with spelling change: z becomes c before e"],
    related: [
      "un abrazo - embrace, hug; una abrazada - embrace",
      "el abrazamiento - embracing; una abrazadera - clamp, clasp",
      "un abrazo de Juanita - Love, Juanita"
    ]
  },
  4: {
    pattern_notes: ["Regular -ir verb endings with spelling change: irregular past participle"],
    related: [
      "Abrid los libros en la página diez, por favor. - Open your books to page ten, please.",
      "Todos los alumnos abrieron los libros en la página diez y Pablo comenzó a leer. - All the students opened their books to page ten, and Paul began to read.",
      "un abrimiento - opening; La puerta está abierta. - The door is open.",
      "abrir paso - to make way; en un abrir y cerrar de ojos - in a wink"
    ]
  },
  5: {
    pattern_notes: ["Regular -er verb endings with spelling change: irregular past participle; stem change: Tenses 1, 6, Imperative"],
    related: [
      "la absolución - absolution, acquittal, pardon; el absolutismo - absolutism, despotism",
      "absolutamente - absolutely; la absolución libre - not guilty verdict",
      "absoluto, absoluta - absolute, unconditional; salir absuelto - to come out clear of any charges",
      "en absoluto - absolutely; nada en absoluto - nothing at all"
    ]
  },
  6: {
    related: [
      "la abstención - abstention, forbearance; el, la abstencionista - abstentionist",
      "abstenerse de - to abstain from, to refrain from; el abstencionismo - abstentionism",
      "la abstinencia - abstinence, fasting; el día de abstinencia - day of fasting",
      "hacer abstinencia - to fast"
    ]
  },
  7: {
    related: [
      "Los amigos de mi hermano me aburren. - My brother's friends bore me.",
      "aburrido, aburrida - bored; una cara de aburrimiento - a bored look",
      "el aburrimiento - boredom, weariness; la aburrición - annoyance, ennui",
      "un aburridor, una aburridora - boring person; ¡Qué aburrimiento! - What a bore!",
      "See also aburrirse."
    ],
    syn: [
      "cansar - to tire (172)"
    ],
    ant: [
      "divertir - to entertain (370)"
    ]
  },
  8: {
    related: [
      "Aquí tienes mi teléfono celular. Puedes entretenerte con una aplicación para no aburrirte. - Here's my cell phone. You can keep yourself amused with an app so you won't be bored.",
      "el aburrimiento - boredom, weariness; aburrirse como una ostra - to be bored stiff",
      "aburridamente - tediously",
      "Me aburro como una ostra. - I'm bored stiff.",
      "See also aburrir."
    ],
    syn: [
      "cansarse - to become tired"
    ],
    ant: [
      "divertirse - to enjoy oneself"
    ]
  },
  9: {
    related: [
      "acabar de + infinitive - to have just + past participle",
      "María acaba de llegar. - Mary has just arrived.",
      "Acabo de comer. - I have just eaten.",
      "Acabamos de terminar la lección. - We have just finished the lesson.",
      "María acababa de llegar. - Mary had just arrived.",
      "Yo acababa de comer. - I had just eaten.",
      "Acabábamos de terminar la lección. - We had just finished the lesson.",
      "el acabamiento - completion; acabado, acabada - finished",
      "acabar con - to put an end to; acabar en - to end in; acabar por - to end by, to finally...",
      "Acabábamos de entrar cuando el teléfono sonó. - We had just entered the house when the telephone rang."
    ]
  },
  10: {
    related: [
      "No aceleres cuando el semáforo cambia a rojo. ¡Es muy peligroso! - Do not accelerate when the traffic light changes to red. It is very dangerous!",
      "aceleradamente - hastily, quickly, speedily; el acelerante, el acelerador - accelerant",
      "la aceleración - haste, acceleration; el aceleramiento - acceleration",
      "el acelerador de partícula - particle accelerator; el pedal del acelerador - accelerator pedal"
    ],
    syn: [
      "apresurarse - to hasten, hurry"
    ],
    ant: [
      "detener - to stop, detain",
      "retardar - to slow down (199)"
    ]
  },
  11: {
    related: [
      "aceptable - acceptable; aceptar + infinitive - to agree + infinitive",
      "el aceptador, la aceptadora - acceptor; aceptar empleo - to take a job",
      "el aceptante - accepter; acepto, acepta - acceptable",
      "la aceptación - acceptance; aceptar o rechazar una oferta - to accept or reject an offer",
      "la acepción - meaning (of a word)"
    ],
    syn: [
      "aprobar - to approve"
    ],
    ant: [
      "negar - to deny, refuse",
      "rechazar - to reject (81)"
    ]
  },
  12: {
    pattern_notes: ["Regular -ar verb endings with spelling change: c becomes qu before e"],
    related: [
      "acerca de - about, regarding; de cerca - close at hand, closely",
      "el acercamiento - approach, approximation; acerca de esto - hereof, about this",
      "cerca de - near; mis parientes cercanos - my close relatives",
      "See also acercarse."
    ],
    syn: [
      "aproximar - to bring close (107)",
      "traer - to bring"
    ],
    ant: [
      "alejar - to move away from (86)"
    ]
  },
  13: {
    pattern_notes: ["Reflexive regular -ar verb endings with spelling change: c becomes qu before e"],
    related: [
      "cerca de - near; cercano, cercana - near, close",
      "de cerca - close at hand, closely; cercar - to enclose, to fence in",
      "cercanamente - soon, shortly; las cercanías - neighborhood, suburbs",
      "See also acercar."
    ],
    ant: [
      "alejarse (de) - to get away from (86, 289)"
    ]
  },
  14: {
    pattern_notes: ["Regular -ar verb endings with stem change: Tenses 1, 6, Imperative"],
    related: [
      "acertado, acertada - proper, fit, sensible; el acertijo - riddle",
      "el acertador, la acertadora - good guesser; acertadamente - opportunely, correctly",
      "acertar a + infinitive - to happen to + infinitive; ciertamente - certainly",
      "acertar con - to come across, to find; Es cierto. - It's certain."
    ],
    ant: [
      "equivocarse - to make a mistake",
      "errar - to err"
    ]
  },
  15: {
    related: [
      "aclamado, aclamada - acclaimed; aclamable - laudable",
      "la aclamación - acclaim, acclamation; por aclamación - unanimously",
      "la reclamación - claim, demand; reclamar - to claim, to demand, to reclaim",
      "reclamar en juicio - to sue; reclamar por daños - to claim damages"
    ],
    syn: [
      "aplaudir - to applaud"
    ],
    ant: [
      "abuchear - to boo (175)"
    ]
  },
  16: {
    related: [
      "una aclaración - explanation; ¡Claro que sí! - Of course!",
      "aclarado, aclarada - cleared, made clear, rinsed; ¡Claro que no! - Of course not!",
      "aclarar la voz - to clear one's throat; ¿Está claro? - Is that clear?",
      "poner en claro - to clarify"
    ],
    syn: [
      "esclarecer - to make clear (344)",
      "explicar - to explain"
    ],
    ant: [
      "complicar - to complicate (76)"
    ]
  },
  17: {
    related: [
      "el acompañador, la acompañadora - companion, chaperon, accompanist",
      "el acompañamiento - accompaniment",
      "el acompañado, la acompañada - assistant",
      "un compañero, una compañera - friend, mate, companion",
      "compañero de cuarto - roommate"
    ],
    ant: [
      "abandonar - to abandon (473)"
    ]
  },
  18: {
    related: [
      "el aconsejador, la aconsejadora - adviser, counselor; aconsejarse - to seek advice",
      "aconsejar con - to consult; aconsejarse de - to consult with",
      "el consejo - advice, counsel; el aconsejamiento - counseling",
      "El tiempo da buen consejo. - Time will tell.",
      "mal aconsejado, mal aconsejada - ill-advised"
    ],
    syn: [
      "recomendar - to recommend",
      "sugerir - to suggest"
    ],
    ant: [
      "desaconsejar - to advise against (18)"
    ]
  },
  19: {
    pattern_notes: ["Regular -ar verb endings with stem change: Tenses 1, 6, Imperative"],
    related: [
      "la acordada - decision, resolution; desacordar - to put out of tune",
      "acordadamente - jointly, by common consent; desacordado, desacordada - out of tune",
      "un acuerdo - agreement; estar de acuerdo con - to be in agreement with",
      "de acuerdo - in agreement; de común acuerdo - unanimously, by mutual agreement",
      "See also acordarse."
    ],
    syn: [
      "estar de acuerdo con - to be in agreement with"
    ],
    ant: [
      "desacordar - to put out of tune"
    ]
  },
  20: {
    pattern_notes: ["Reflexive regular -ar verb endings with stem change: Tenses 1, 6, Imperative"],
    related: [
      "si mal no me acuerdo - if I remember correctly",
      "Lo siento, pero no me acuerdo de su nombre. - I'm sorry, but I don't remember your name.",
      "See also acordar."
    ],
    syn: [
      "recordar - to remember",
      "rememorar - to remember (32)"
    ],
    ant: [
      "olvidar - to forget"
    ]
  },
  21: {
    pattern_notes: ["Reflexive regular -ar verb endings with stem change: Tenses 1, 6, Imperative"],
    related: [
      "Todas las noches me acuesto a las diez y mi hermanito se acuesta a las ocho. - Every night, I go to bed at ten and my little brother goes to bed at eight.",
      "el acostamiento - lying down; acostar - to put to bed",
      "acostado, acostada - in bed, lying down",
      "Note: Do not use acostar to express to accost; use abordar (54).",
      "acostarse con las gallinas - to go to bed very early"
    ],
    ant: [
      "levantarse - to get up"
    ]
  },
  22: {
    related: [
      "acostumbradamente - customarily; acostumbrado, acostumbrada - accustomed",
      "la costumbre - custom, habit; acostumbrarse a algo - to become accustomed to something",
      "de costumbre - customary, usual",
      "tener por costumbre - to be in the habit of"
    ],
    syn: [
      "soler - to be accustomed (Def. and Imp.)"
    ]
  },
  23: {
    related: [
      "un cuchillo - knife; acuchillado, acuchillada - knifed, slashed",
      "un cuchillo de monte - hunting knife; las mangas acuchilladas - slashed sleeves (fashion)",
      "un cuchillo de cocina - kitchen knife"
    ],
    syn: [
      "apuñalar - to stab (259)",
      "herir - to wound"
    ]
  },
  24: {
    related: [
      "acudir en socorro de - to go to help; acudir a un examen - to take an exam",
      "acudir con el remedio - to bring the remedy; acudir a alguien - to give help to someone",
      "acudir a los tribunales - to go to court; acudir en ayuda de alguien - to come to someone's rescue",
      "acudir a una cita - to keep an appointment"
    ],
    syn: [
      "asistir - to assist, attend",
      "auxiliar - to help (106)",
      "ayudar - to help",
      "socorrer - to help"
    ]
  },
  25: {
    related: [
      "Tenemos derecho de encontrarnos cara a cara con una persona que nos acusa de un crimen. - We have the right to face a person who accuses us of a crime.",
      "La propia conciencia acusa. - One's own conscience accuses.",
      "el acusado, la acusada - defendant, accused; acusar de robo - to accuse of robbery",
      "la acusación - accusation; acusar recibo de una cosa - to acknowledge receipt of something",
      "el acusador, la acusadora - accuser",
      "acusarse de un pecado - to confess a sin"
    ],
    syn: [
      "denunciar - to denounce"
    ],
    ant: [
      "absolver - to absolve",
      "defender - to defend",
      "perdonar - to pardon"
    ]
  },
  26: {
    related: [
      "el adelantamiento - advance, growth, increase, progress",
      "adelante - ahead, forward; ¡Adelante! - Come in! Go ahead!",
      "adelantar dinero - to advance money; un adelanto - advance payment",
      "en lo adelante - in the future; de aquí en adelante - henceforth; de hoy en adelante - from now on",
      "los adelantos tecnológicos - technological advances, progress",
      "See also adelantarse."
    ],
    syn: [
      "avanzar - to advance",
      "progresar - to progress (235)"
    ],
    ant: [
      "atrasar - to retard, to delay (2)",
      "retrasar - to delay, to postpone"
    ]
  },
  27: {
    related: [
      "adelantado, adelantada - bold, anticipated, fast (watch or clock)",
      "adelantadamente - in anticipation, beforehand",
      "más adelante - later on, farther on",
      "llevar adelante - to carry on, to go ahead",
      "See also adelantar."
    ],
    syn: [
      "avanzar - to advance"
    ],
    ant: [
      "retirarse - to move back, to withdraw (414, 64)",
      "retrasarse - to be delayed, to be late (415, 64)"
    ]
  },
  28: {
    related: [
      "un adivino, una adivina - prophet, fortune teller, guesser",
      "la adivinación - fortune telling; una adivinanza - prophecy, prediction, riddle",
      "¡Adivine quién soy! - Guess who I am!",
      "adivinar el pensamiento de alguien - to read a person's mind"
    ],
    syn: [
      "predecir - to predict",
      "pronosticar - to forecast, foretell (424)"
    ]
  },
  29: {
    related: [
      "el admirador, la admiradora - admirer; sentir admiración por alguien - to feel admiration for someone",
      "la admiración - admiration; hablar en tono admirativo - to speak in an admiring tone",
      "admirable - admirable; admirablemente - admirably",
      "admirativamente - admiringly, with admiration; causar admiración - to inspire admiration"
    ],
    ant: [
      "despreciar - to despise, to scorn (57)"
    ]
  },
  30: {
    related: [
      "la admisión - acceptance, admission; admitir una reclamación - to accept a claim",
      "admisible - admissible; el examen de admisión - entrance exam"
    ],
    syn: [
      "permitir - to permit"
    ],
    ant: [
      "rechazar - to reject (81)",
      "rehusar - to refuse (481)"
    ]
  },
  31: {
    related: [
      "El Congreso adoptó una nueva ley para proteger a los consumidores. - Congress adopted a new law to protect consumers.",
      "la adopción - adoption; adoptable - adoptable",
      "el adopcionismo - adoptionism; adoptado, adoptada - adopted"
    ],
    ant: [
      "abandonar - to abandon (473)"
    ]
  },
  32: {
    related: [
      "el adorador, la adoradora - adorer, worshipper; adorablemente - adorably, adoringly",
      "adorable - adorable; adorado, adorada - adored",
      "la adoración - adoration, worship, veneration"
    ],
    syn: [
      "amar - to love",
      "venerar - to venerate (409)"
    ],
    ant: [
      "despreciar - to despise (57)",
      "odiar - to hate (232)"
    ]
  },
  33: {
    related: [
      "el adquiridor, la adquiridora - acquirer; los bienes adquiridos - acquired wealth",
      "el, la adquirente - acquirer, purchaser; adquirible - obtainable",
      "la adquisición - acquisition, attainment; adquirir un hábito - to acquire a habit"
    ],
    syn: [
      "comprar - to buy",
      "obtener - to obtain",
      "recibir - to receive, get"
    ],
    ant: [
      "dar - to give",
      "perder - to lose"
    ]
  },
  34: {
    related: [
      "advertido, advertida - skillful, clever; después de repetidas advertencias - after repeated warnings",
      "la advertencia - warning, notice, foreword",
      "advertidamente - advisedly; hacer una advertencia a un niño - to correct a child's inappropriate behavior",
      "un advertimiento - notice, warning"
    ],
    syn: [
      "aconsejar - to advise",
      "avisar - to advise (340)"
    ]
  },
  35: {
    related: [
      "afeitar - to shave; una afeitadora - shaving machine, shaver",
      "un afeitado - a shave; la maquinilla (de afeitar) eléctrica - electric shaver, razor",
      "el afeite - cosmetic, makeup",
      "Esta mañana, me levanté, me afeité y me fui al trabajo. - This morning I got up, shaved, and went to work."
    ],
    syn: [
      "rasurarse - to shave (one's beard) (292)"
    ]
  },
  36: {
    related: [
      "Me agarré bien al paraguas, pero hacía demasiado viento. - I held onto my umbrella tightly, but it was too windy.",
      "el agarro - grasp; agarrarse a/de - to seize, to hold on",
      "la agarrada - quarrel, scrap; agarrarse una fiebre - to catch a fever"
    ],
    syn: [
      "asir - to seize, grasp",
      "coger - to seize, grasp (Spain: see note in coger)",
      "tomar - to take"
    ],
    ant: [
      "soltar - to let go (138)",
      "liberar - to release (409)"
    ]
  },
  37: {
    related: [
      "la agitación - agitation, excitement; agitarse - to fidget, to become agitated",
      "agitado, agitada - agitated, excited; un agitador, una agitadora - agitator, shaker"
    ],
    syn: [
      "mover - to move",
      "sacudir - to shake, jolt"
    ],
    ant: [
      "aquietar - to calm down (11)",
      "calmar - to calm (54)"
    ]
  },
  38: {
    related: [
      "agotador, agotadora - exhausting; agotable - exhaustible",
      "el agotamiento - exhaustion; agotado, agotada - exhausted, out of print, out of stock, sold out",
      "agotarse - to become exhausted"
    ],
    syn: [
      "cansar - to tire (172)",
      "gastar - to wear out, waste"
    ]
  },
  39: {
    related: [
      "agradable - pleasing, pleasant, agreeable; de su agrado - to one's liking",
      "agradablemente - agreeably, pleasantly; ser del agrado de uno - to be to one's taste",
      "el agrado - pleasure, liking; Es de mi agrado. - It's to my liking.",
      "desagradable - unpleasant, disagreeable"
    ],
    syn: [
      "gustar - to like (Def. and Imp.)",
      "satisfacer - to satisfy"
    ],
    ant: [
      "desagradar - to be unpleasant (39)"
    ]
  },
  40: {
    pattern_notes: ["Regular -er verb endings with spelling change: c becomes zc before a or o"],
    related: [
      "agradecido, agradecida - thankful, grateful; Yo le agradezco el regalo. - I am grateful for the gift.",
      "el agradecimiento - gratitude, gratefulness",
      "muy agradecido - much obliged; desagradecidamente - ungratefully"
    ],
    syn: [
      "dar las gracias a - to thank",
      "reconocer - to be grateful for"
    ],
    ant: [
      "desagradecer - to be ungrateful (40)"
    ]
  },
  41: {
    related: [
      "Un agujero negro se agranda al agarrar los objetos que pasan de cerca. - A black hole grows by grabbing objects that pass nearby.",
      "el agrandamiento - aggrandizement, increase; grande - great, big, large, grand, huge",
      "en grande - in a grand way; la grandeza - greatness, size",
      "grandemente - greatly"
    ],
    syn: [
      "añadir - to add",
      "crecer - to grow",
      "incrementar - to augment, increase (11)"
    ],
    ant: [
      "disminuir - to diminish (271)",
      "reducir - to reduce"
    ]
  },
  42: {
    related: [
      "agraviadamente - offensively; agravante - aggravating",
      "agraviador, agraviadora - insulting; una agravación, un agravamiento - aggravation",
      "el agravio - offense, wrongful injury"
    ],
    syn: [
      "empeorar - to make worse (409)"
    ],
    ant: [
      "mejorar - to improve"
    ]
  },
  43: {
    pattern_notes: ["Regular -ar verb endings with spelling change: g becomes gu before e"],
    related: [
      "agregarse a - to join; agregar dos a cinco - to add two to five",
      "un agregado comercial - commercial attaché",
      "desagregar - to disintegrate, to separate",
      "un agregado cultural, una agregada cultural - cultural attaché",
      "una agregación - aggregation"
    ],
    syn: [
      "añadir - to add",
      "colegir - to collect",
      "recoger - to gather, collect"
    ],
    ant: [
      "segregar - to segregate (421)",
      "sustraer - to subtract, to take away (477)"
    ]
  },
  44: {
    related: [
      "una agrupación, un agrupamiento - group, cluster; un grupo - group",
      "una agrupación coral - choral group",
      "agrupado, agrupada - grouped",
      "agruparse - to form a group"
    ],
    syn: [
      "unir - to unite, join"
    ],
    ant: [
      "separar - to separate, set apart"
    ]
  },
  45: {
    related: [
      "Aguardamos con inquietud los resultados de las elecciones presidenciales. - We are waiting anxiously for the results of the presidential elections.",
      "la aguardada - expecting, waiting; guardar silencio - to keep silent",
      "guardar - to guard, to watch over; ¡Dios guarde al Rey! - God save the King!"
    ],
    syn: [
      "esperar - to wait for, to hope"
    ]
  },
  46: {
    related: [
      "un ahorrador de tiempo - time saver; los ahorros - savings",
      "ahorrador, ahorradora - thrifty person; el ahorramiento - saving, economy"
    ],
    syn: [
      "economizar - to economize on (339)"
    ],
    ant: [
      "gastar - to waste",
      "despilfarrar - to squander, to waste (46)"
    ]
  },
  47: {
    pattern_notes: ["Regular -ar verb endings with spelling change: z becomes c before e"],
    related: [
      "Afortunadamente, la estropeada barca de remos alcanzó la orilla antes de hundirse. - Fortunately, the damaged rowboat reached the shore before sinking.",
      "el alcance - overtaking, reach; al alcance del oído - within earshot",
      "al alcance de - within reach of; alcanzable - attainable, reachable",
      "dar alcance a - to overtake; el alcanzador, la alcanzadora - pursuer"
    ],
    syn: [
      "conseguir - to attain",
      "lograr - to attain (29)",
      "obtener - to obtain"
    ],
    ant: [
      "perder - to lose"
    ]
  },
  48: {
    related: [
      "la alegría - joy, rejoicing, mirth; alegremente - gladly, cheerfully",
      "alegro - allegro; alegre - happy, joyful, merry, bright",
      "tener mucha alegría - to be very glad; alegrar la fiesta - to liven up the party",
      "¡Qué alegría! - What joy!; saltar de alegría - to jump for joy"
    ],
    syn: [
      "disfrutar - to enjoy",
      "divertirse - to have a good time",
      "gozar - to enjoy"
    ],
    ant: [
      "entristecerse - to become sad (345)"
    ]
  },
  49: {
    pattern_notes: ["Regular -ar verb endings with stem change: Tenses 1, 6, Imperative; spelling change: z becomes c before e"],
    related: [
      "Todos los días desayuno en casa, almuerzo en la escuela y ceno con mi familia. - Every day I breakfast at home, lunch at school, and have dinner with my family.",
      "el desayuno - breakfast; cenar - to have dinner, supper",
      "el almuerzo - lunch; una almorzada - handful",
      "la cena - dinner, supper; desayunarse - to have breakfast"
    ],
    syn: [
      "comer - to eat",
      "tomar el almuerzo - to have lunch"
    ]
  },
  50: {
    related: [
      "El verano pasado, alquilamos una cabaña en la playa, cerca de Cancún. - Last summer, we rented a hut at the beach, near Cancún.",
      "alquilable - rentable; desalquilarse - to become vacant, unrented",
      "SE ALQUILA - for rent; desalquilado, desalquilada - unrented, unlet, vacant",
      "ALQUILA - available"
    ],
    syn: [
      "arrendar - to rent (352)"
    ],
    ant: [
      "desalquilar - to vacate, to stop renting (50)"
    ]
  },
  51: {
    related: [
      "alumbrante - illuminating, enlightening",
      "el alumbramiento - lighting; el alumbrado fluorescente - fluorescent lighting",
      "el alumbrado indirecto - indirect lighting",
      "la lumbre - fire, light; calentarse a la lumbre - to warm oneself by the fire"
    ],
    syn: [
      "aclarar - to clarify",
      "iluminar - to illuminate (107)"
    ],
    ant: [
      "apagar - to extinguish"
    ]
  },
  52: {
    related: [
      "Mi tío se alumbró en la fiesta. Afortunadamente, él me había dado las llaves de su coche. - My uncle got tipsy at the party. Fortunately, he had given me his car keys.",
      "See also alumbrar."
    ],
    syn: [
      "alzar el codo - to drink to excess"
    ],
    ant: [
      "abstenerse del alcohol - to abstain from alcohol",
      "ser abstemio, abstemia - to be a teetotaler"
    ]
  },
  53: {
    pattern_notes: ["Regular -ar verb endings with spelling change: z becomes c before e"],
    related: [
      "alzar velas - to set the sails, to hoist sail; el alzo - robbery, theft",
      "alzar con - to run off with, to steal; alzar la mano - to threaten, to raise one's hand",
      "la alza - rise, rising; estar en alza - to be on the rise",
      "alzar la voz - to raise one's voice",
      "el alzamiento - raising, lifting; alzar el codo - to drink to excess"
    ],
    syn: [
      "subir - to go up, to rise",
      "elevar - to elevate (259)",
      "levantar - to lift"
    ],
    ant: [
      "bajar - to lower, descend"
    ]
  },
  54: {
    related: [
      "la amabilidad - amiability, kindness; amablemente - amiably, kindly",
      "amable - amiable, kind, affable; el amor - love; amante - lover",
      "Note: To say 'to love' in common usage, prefer querer or gustar. Amar is often used in poetic or religious contexts.",
      "También los pecadores aman a los que los aman. - Even sinners love those who love them. (Luke 6:32)"
    ],
    syn: [
      "adorar - to adore",
      "querer bien a - to love"
    ],
    ant: [
      "detestar - to detest (250)",
      "odiar - to hate (232)"
    ]
  },
  55: {
    related: [
      "la añadidura - increase, addition; de añadidura - extra, for good measure",
      "por añadidura - in addition, besides; añadido, añadida - added, additional"
    ],
    syn: [
      "adicionar - to add (54)",
      "agregar - to add, gather",
      "sumar - to add (54)"
    ],
    ant: [
      "sustraer - to subtract (477)"
    ]
  },
  56: {
    related: [
      "Andar is a very useful verb for beginning students. Pay attention to the spelling change in Tenses 3 and 7.",
      "¿Cómo andan los negocios? - How's business?",
      "Anda despacio que tengo prisa. - Make haste slowly.",
      "Amadís de Gaula fue un caballero andante de la Edad Media. - Amadis of Gaul was a knight-errant of the Middle Ages.",
      "¡Anda a pasear! - Take a walk!",
      "¡A Magdalena le gusta andar a caballo! Anda a caballo tres veces por semana. - Madeleine loves horseback riding. She rides a horse three times per week.",
      "andarse - to go away; las andanzas - events",
      "buena andanza - good fortune; mala andanza - bad fortune; a todo andar - at full speed",
      "desandar - to retrace one's steps; andante - errant; un caballero andante - knight-errant",
      "Anda con Dios. - Go with God.",
      "andar con cien ojos - to be cautious",
      "el andar - gait; andar a gatas - to crawl, to walk on all fours",
      "andar a caballo - to ride a horse",
      "Dime con quién andas y te diré quién eres. - Tell me who your friends are and I will tell you who you are.",
      "Poco a poco se anda lejos. - Little by little, one goes far."
    ],
    syn: [
      "caminar - to walk",
      "ir - to go",
      "marchar - to walk, march"
    ],
    ant: [
      "detenerse - to stop",
      "pararse - to stop"
    ]
  },
  57: {
    related: [
      "el, la anunciante - advertiser; el anuncio - advertisement, announcement",
      "la Anunciación - Annunciation; el cartel anunciador - billboard",
      "el anunciador, la anunciadora - advertiser, announcer; los anuncios por palabras - classified advertisements"
    ],
    syn: [
      "adivinar - to divine, to foretell",
      "predecir - to predict, to foretell",
      "proclamar - to proclaim"
    ],
    ant: [
      "callarse - to be silent"
    ]
  },
  58: {
    pattern_notes: ["Regular -ar verb endings with spelling change: g becomes gu before e"],
    related: [
      "el apagador, el extintor - fire extinguisher; el apagavelas - candle extinguisher, snuffer",
      "el apagón - blackout",
      "apagadizo, apagadiza - fire resistant",
      "apagar la computadora - to shut down the computer",
      "¡Apaga y vámonos! - Let's end this and go."
    ],
    syn: [
      "extinguir - to extinguish (193)"
    ],
    ant: [
      "encender - to light, to turn on"
    ]
  },
  59: {
    pattern_notes: ["Regular -er verb endings with spelling change: c becomes zc before a or o"],
    related: [
      "un aparecimiento - apparition; aparecerse entre sueños - to see someone in a dream",
      "un aparecido - ghost",
      "una aparición - apparition, appearance; parecer - to seem, to appear",
      "aparecerse en casa - to arrive home unexpectedly",
      "See also parecerse."
    ],
    syn: [
      "surgir - to arise, appear"
    ],
    ant: [
      "desaparecer - to disappear (59)"
    ]
  },
  60: {
    related: [
      "Al fin del espectáculo, el público aplaudió con entusiasmo. - At the end of the show, the audience applauded enthusiastically.",
      "el aplauso - applause; con el aplauso de - to the applause of",
      "el aplaudidor, la aplaudidora - applauder; una salva de aplausos - thunderous applause"
    ],
    syn: [
      "aclamar - to acclaim, applaud",
      "felicitar - to congratulate",
      "palmear - to clap hands (206)"
    ],
    ant: [
      "abuchear - to boo (175)"
    ]
  },
  61: {
    related: [
      "El príncipe Luis se apoderó del trono después de la abdicación de su padre Felipe V. - Prince Louis took the throne after the abdication of his father, Philip V.",
      "poder - to be able; apoderarse de algo - to take possession of something",
      "el poder - power; apoderado, apoderada - empowered",
      "el apoderado - proxy, representative; apoderar - to empower, to authorize"
    ],
    syn: [
      "apropiarse - to appropriate, take (106, 289)"
    ],
    ant: [
      "dar - to give"
    ]
  },
  62: {
    related: [
      "el aprecio - appreciation, esteem; preciar - to appraise, to estimate",
      "la apreciación - appreciation, estimation; el precio - price",
      "apreciable - appreciable, worthy",
      "no tener precio - to be priceless",
      "la apreciabilidad - appreciability; un precio fijo - set price, fixed price"
    ],
    syn: [
      "estimar - to estimate, esteem"
    ],
    ant: [
      "despreciar - to despise, scorn (57)"
    ]
  },
  63: {
    related: [
      "Aprender is an important verb to learn because it is regular and appears in many everyday expressions.",
      "En la clase de español estamos aprendiendo a hablar, a leer y a escribir en español. - In Spanish class we are learning to speak, read and write in Spanish.",
      "Machacando se aprende el oficio. - Practice makes perfect.",
      "Mi abuela aprendió a navegar en Internet. - My grandmother learned to surf the Internet.",
      "Estoy aprendiendo el diseño web para ser administrador de web. - I am learning web design to become a webmaster.",
      "el aprendizaje - apprenticeship; el aprendizaje en línea - online learning, e-learning",
      "el aprendiz, la aprendiza - apprentice",
      "aprender a + infinitive - to learn + infinitive",
      "aprender de memoria - to memorize",
      "aprender con - to study with",
      "desaprender - to unlearn",
      "aprendiz de todo, oficial de nada - Jack of all trades, master of none"
    ]
  },
  64: {
    related: [
      "Mateo se apresuró a la tienda de teléfonos celulares. - Matthew hurried to the cell phone store.",
      "apresurado, apresurada - hasty, quick; el apresuramiento - hastiness",
      "apresuradamente - hastily; apresurar - to accelerate, to rush",
      "la prisa - haste, hurry; tener prisa - to be in a hurry",
      "apresurarse a + infinitive - to hurry + infinitive"
    ],
    syn: [
      "acelerar - to accelerate, hasten",
      "tener prisa - to be in a hurry"
    ],
    ant: [
      "detenerse - to stop",
      "pararse - to stop"
    ]
  },
  65: {
    pattern_notes: ["Regular -ar verb endings with stem change: Tenses 1, 6, Imperative"],
    related: [
      "la aprobación - approbation, approval, consent; aprobado por mayoría - accepted by a majority",
      "la desaprobación - disapproval",
      "el aprobado - passing grade in an exam; comprobar - to verify, compare, check, prove",
      "aprobado, aprobada - accepted, admitted, approved, passed"
    ],
    syn: [
      "aceptar - to accept"
    ],
    ant: [
      "negar - to deny",
      "desaprobar - to disapprove (65)"
    ]
  },
  66: {
    pattern_notes: ["Regular -ar verb"],
    related: [
      "aprovechado, aprovechada - economical; aprovechar - to make use of",
      "aprovechable - available, profitable; aprovechar la ocasión - to take the opportunity",
      "aprovechamiento - use, utilization; aprovechón, aprovechona - opportunist",
      "aprovecharse de - to take advantage of, to abuse"
    ],
    syn: [
      "usar - to use",
      "utilizar - to utilize"
    ]
  },
  67: {
    related: [
      "No te apures. Me ocuparé de todo. - Don't worry. I'll take care of everything.",
      "apurar - to purify, to exhaust, to consume, to annoy, to tease",
      "apurar la paciencia de uno - to wear out someone's patience",
      "apurar todos los recursos - to exhaust every recourse; apurarse por poco - to worry over trivialities",
      "el apuro - difficulty, trouble; estar en un apuro - to be in a fix"
    ],
    syn: [
      "preocuparse - to worry, be concerned"
    ],
    ant: [
      "despreocuparse - to stop worrying (372)",
      "tranquilizarse - to calm down (339, 289)"
    ]
  },
  68: {
    pattern_notes: ["Regular -ar verb endings with spelling change: c becomes qu before e"],
    related: [
      "Si tu computadora se bloquea, apágala y arráncala de nuevo. - If your computer freezes up, shut it down and boot it up again.",
      "un arrancarraíces - tool to pull out roots; la arrancadura - extraction",
      "arrancar a - to snatch away from; el arranque - starter (engine)",
      "arrancar de raíz - to cut up, to pull out by the root",
      "arrancar la computadora - to turn on, boot up the computer"
    ],
    syn: [
      "desarraigar - to uproot (341)",
      "extirpar - to extirpate (332)",
      "extraer - to extract (477)"
    ],
    ant: [
      "apagar (un motor) - to shut down (an engine)"
    ]
  },
  69: {
    related: [
      "Es muy tarde. Arreglemos la factura y salgamos. - It's very late. Let's settle the bill and leave.",
      "arregladamente - regularly; arreglar una factura - to pay a bill",
      "arreglarse con - to settle with, to reach an agreement; con arreglo a - according to",
      "un reglamento - rule, regulation; un arreglo - agreement, solution",
      "arreglarse por las buenas - to settle a matter in a friendly way",
      "arreglado, arreglada - neat, orderly; arreglar una cuenta - to settle an account"
    ],
    syn: [
      "ajustar - to adjust (259)",
      "reparar - to repair"
    ],
    ant: [
      "desarreglar - to make untidy, disarrange (69)"
    ]
  },
  70: {
    related: [
      "Un buen competidor no arroja nunca la esponja. - A good competitor never throws in the towel.",
      "el arrojador, la arrojadora - thrower; arrojar la esponja - to throw in the towel",
      "arrojado, arrojada - fearless",
      "el arrojo - fearlessness"
    ],
    syn: [
      "echar - to throw, cast",
      "lanzar - to throw",
      "tirar - to pitch, to throw"
    ],
    ant: [
      "atrapar - to catch (332)",
      "coger - to catch"
    ]
  },
  71: {
    related: [
      "Cuando contestes una pregunta, primero piensa y luego articula claramente. - When you answer a question, first think and then articulate clearly.",
      "articuladamente - clearly, distinctly; el, la articulista - someone who writes articles",
      "la articulación - articulation, pronunciation; articular claramente - to articulate clearly"
    ],
    syn: [
      "pronunciar - to pronounce"
    ],
    ant: [
      "desarticular - to take apart (71)"
    ]
  },
  72: {
    related: [
      "el seguro - insurance; seguramente - surely, securely",
      "asegurable - insurable; ¡Ya puede usted asegurarlo! - You can be sure of it!",
      "el asegurado, la asegurada - insured person",
      "la seguridad - security, surety; tener por seguro - to be sure, confident"
    ],
    syn: [
      "afirmar - to affirm, assert (243)",
      "asegurarse - to make sure (64)",
      "certificar - to certify",
      "confirmar - to confirm (243)"
    ]
  },
  73: {
    pattern_notes: ["Irregular -ir verb in Tenses 1, 6, and Imperative"],
    related: [
      "Afortunadamente, el buen samaritano me asió del brazo para que no me cayera. - Fortunately, the Good Samaritan grabbed my arm so that I would not fall.",
      "asir de los cabellos - to grab by the hair; asirse - to quarrel with each other",
      "asirse a, asirse de - to take hold of, seize, grab",
      "asirse con - to grapple with; asir del brazo - to get hold of by the arm"
    ],
    syn: [
      "agarrar - to grasp",
      "coger - to seize, grasp (Spain: see note in coger)"
    ],
    ant: [
      "desasir - to undo (73)",
      "soltar - to let go (138)"
    ]
  },
  74: {
    related: [
      "asistir a - to attend, to be present at; la asistencia social - social welfare",
      "la asistencia - attendance, presence; la asistencia técnica - technical assistance, tech support",
      "Habríamos asistido a la boda si hubiéramos estado invitados. - We would have attended the wedding if we had been invited."
    ],
    syn: [
      "acudir - to attend"
    ],
    ant: [
      "faltar - to miss"
    ]
  },
  75: {
    related: [
      "asustado, asustada - frightened, scared; un susto - fright, scare",
      "asustadizo, asustadiza - easily frightened, shy; asustarse de + infinitive - to be afraid to + infinitive",
      "asustador, asustadora - frightening; asustarse por nada - to be frightened by the slightest thing",
      "asustar - to frighten, to scare",
      "Me asusto de pensarlo. - It frightens me to think about it."
    ],
    syn: [
      "espantarse - to be frightened (292)"
    ],
    ant: [
      "tranquilizarse - to calm down (339, 289)"
    ]
  },
  76: {
    pattern_notes: ["Regular -ar verb endings with spelling change: c becomes qu before e"],
    related: [
      "Cuando Francesca tiene una dificultad, ella ataca el problema valientemente. - When Francesca has trouble, she attacks the problem bravely.",
      "el ataque - attack; el, la atacante - attacker",
      "atacado, atacada - attacked; el atacador, la atacadora - aggressor",
      "un ataque al corazón - a heart attack"
    ],
    syn: [
      "asaltar - to assault, attack (427)"
    ],
    ant: [
      "defender - to defend",
      "proteger - to protect"
    ]
  },
  77: {
    related: [
      "mantener - to maintain; atenerse al convenio - to abide by the agreement",
      "atenerse a - to depend on, rely on; atenerse a las reglas - to abide by the rules"
    ],
    syn: [
      "amoldarse - to adapt oneself, to conform (289)",
      "obedecer - to obey"
    ]
  },
  78: {
    related: [
      "la atracción - attraction; atracción sexual - sex appeal",
      "las atracciones - entertainment; atrayentemente - attractively",
      "atrayente - appealing, attractive; atractivo, atractiva - attractive",
      "el parque de atracciones - amusement park",
      "atraer las miradas - to attract attention"
    ],
    syn: [
      "encantar - to enchant (Def. and Imp.)",
      "seducir - to seduce (381)"
    ],
    ant: [
      "rechazar - to repel (81)",
      "repulsar - to repulse (2)"
    ]
  },
  79: {
    pattern_notes: ["Regular -ar verb endings with stem change: Tenses 1, 6, Imperative"],
    related: [
      "atravesar con - to run through, to pierce; atravesado, atravesada - cross-eyed, lying across",
      "travesar - to cross; atravesable - traversable",
      "atravesar la calle - to cross the street; a través de - across, through",
      "la travesía - crossing, voyage"
    ],
    syn: [
      "cruzar - to cross",
      "pasar - to go over"
    ]
  },
  80: {
    related: [
      "atrevido, atrevida - daring, bold; ¡Atrévete! - You just dare!",
      "el atrevimiento - audacity, boldness; Hazlo si te atreves. - Do it if you dare.",
      "atrevidamente - boldly, daringly; atreverse a + infinitive - to dare to + infinitive",
      "atreverse con, atreverse contra - to be insolent to, to be offensive toward"
    ],
    syn: [
      "osar - to dare, to venture"
    ],
    ant: [
      "acobardarse - to turn cowardly (39, 289)"
    ]
  },
  81: {
    pattern_notes: ["Regular -ar verb endings with spelling change: z becomes c before e"],
    related: [
      "¿Puede usted avanzarme un poco de dinero? - Could you advance me a little money?",
      "avanzado, avanzada - advanced; de edad avanzada - advanced in years",
      "la avanzada - advance guard; los avances tecnológicos - technological advances",
      "el avance - advance; el avanzo - balance sheet"
    ],
    syn: [
      "adelantar - to advance",
      "progresar - to progress (235)"
    ],
    ant: [
      "retrasar - to delay, to retard"
    ]
  },
  82: {
    pattern_notes: ["Regular -ar verb endings with spelling changes: z becomes c before e; gu becomes gü before e"],
    related: [
      "avergonzado, avergonzada - ashamed; avergonzarse - to be ashamed",
      "tener vergüenza - to be ashamed; la desvergüenza - shamelessness",
      "la vergüenza - shame, embarrassment; desvergonzado, desvergonzada - shameless, unashamed",
      "sin vergüenza - shameless"
    ],
    syn: [
      "humillar - to humiliate (261)"
    ]
  },
  83: {
    pattern_notes: ["Regular -ar verb endings with spelling change: gu becomes gü before e"],
    related: [
      "Antes de enviar un mensaje de texto, averiguo si hay faltas de ortografía. - Before sending a text, I check if there are spelling errors.",
      "el averiguador, la averiguadora - investigator; averiguable - investigable, verifiable",
      "la averiguación - inquiry, investigation; averiguadamente - surely, certainly"
    ],
    syn: [
      "inquirir - to inquire, investigate (33)",
      "investigar - to investigate (421)"
    ]
  },
  84: {
    related: [
      "la ayuda - aid, assistance, help; la ayuda financiera - financial aid",
      "el ayuda de cámara - valet; A quien madruga, Dios le ayuda. - The early bird catches the worm.",
      "un ayudador, una ayudadora - helper; ayudante - assistant",
      "¡Ayúdame! - Help me!",
      "el menú de ayuda - help menu"
    ],
    syn: [
      "asistir - to assist",
      "auxiliar - to help (106)",
      "proteger - to protect",
      "socorrer - to help"
    ],
    ant: [
      "abandonar - to abandon (473)",
      "impedir - to hinder, impede"
    ]
  },
  85: {
    related: [
      "Cuando el gato va a sus devociones, bailan los ratones. - When the cat is away, the mice will play.",
      "un bailarín, una bailarina - dancer (professional); un bailador, una bailadora - dancer",
      "la música bailable - danceable music",
      "un baile - dance; un bailete - ballet"
    ],
    syn: [
      "danzar - to dance (81)"
    ]
  },
  86: {
    related: [
      "la baja - reduction, fall in prices; rebajar - to reduce",
      "la bajada - descent; bajar de - to get off",
      "en voz baja - in a low voice; el piso bajo - ground floor",
      "bajar, bajarse el correo electrónico - to download e-mail; bajo - down, below",
      "¿En qué estación debo bajar? - At what station do I need to get off?"
    ],
    syn: [
      "descender - to descend (354)",
      "telecargar - to download (111)",
      "descargar - to download (111)"
    ],
    ant: [
      "levantar - to raise",
      "subir - to go up"
    ]
  },
  87: {
    related: [
      "Cuando vi al ladrón en mi casa, balbuceé: ¿Qué quieres aquí? - When I saw the burglar in my house, I stammered: What do you want here?",
      "balbuciente - stammering, stuttering",
      "el balbuceo, la balbucencia - stuttering, stammering"
    ],
    syn: [
      "balbucir - to stammer (386)",
      "tartamudear - to stammer (206)"
    ]
  },
  88: {
    related: [
      "Me baño antes de acostarme. Me ayuda a relajarme. - I take a bath before going to bed. It helps me relax.",
      "una bañera, una bañadera - bathtub; un baño de vapor - steam bath",
      "un bañador, una bañadora - bather; bañar a la luz - to light up, illuminate",
      "un baño - bath, bathing; bañar - to bathe"
    ],
    syn: [
      "ducharse - to take a shower",
      "lavarse - to wash oneself",
      "limpiarse - to clean oneself",
      "mojarse - to get wet"
    ],
    ant: [
      "ensuciarse - to get dirty (195)"
    ]
  },
  89: {
    related: [
      "Miguel, tráigame la escoba, barreremos la cocina antes de la fiesta. - Michael, bring me the broom, we'll sweep the kitchen before the party.",
      "la barredora de calle - street sweeper; la barredora eléctrica, la aspiradora - vacuum cleaner",
      "la barredura - sweeping"
    ],
    syn: [
      "cepillar - to brush",
      "limpiar - to clean"
    ]
  },
  90: {
    pattern_notes: ["Regular -ar verb endings with spelling change: z becomes c before e"],
    related: [
      "Un buque argentino fue bautizado Francisco en 2013 en honor al Papa Francisco. - An Argentine vessel was christened Francis in 2013 in honor of Pope Francis.",
      "el bautisterio - baptistery; el, la Bautista - Baptist",
      "el bautismo - baptism, christening; bautizar una calle - to name a street",
      "bautismal - baptismal"
    ],
    syn: [
      "cristianar - to baptize, to christen (249)"
    ]
  },
  91: {
    related: [
      "una bebida - drink, beverage; embebedor, embebedora - absorbent",
      "beber de - to drink from; beber como una esponja - to drink like a fish",
      "beber a la salud - to drink to health",
      "embeber - to soak in, soak up, imbibe",
      "embeberse en - to absorb oneself in, immerse oneself in"
    ],
    syn: [
      "tomar una bebida - to take a drink, to drink"
    ]
  },
  92: {
    pattern_notes: ["Irregular verb"],
    related: [
      "la bendición - benediction, blessing; el pan bendito - communion bread (blessed)",
      "las bendiciones nupciales - marriage blessings",
      "Dormí como un bendito. - I slept like a baby.",
      "See also maldecir."
    ],
    syn: [
      "consagrar - to consecrate (259)"
    ],
    ant: [
      "maldecir - to curse"
    ]
  },
  93: {
    related: [
      "Yo lo borré todo y recomencé el trabajo. - I erased everything and started the job again.",
      "la goma de borrar - eraser; desborrar - to clean off knots from cloth",
      "la borradura - erasure",
      "el borrador - eraser, rough draft; emborrar - to pad, to stuff, to wad, to gulp down food",
      "la tecla de borrado - delete key"
    ],
    syn: [
      "eliminar - to eliminate (107)",
      "obliterar - to erase, obliterate (227)",
      "suprimir - to delete, suppress"
    ]
  },
  94: {
    pattern_notes: ["Regular -ar verb endings with spelling change: z becomes c before e"],
    related: [
      "¡Qué película tan aburrida! Bostezamos de principio a fin. - What a boring movie! We yawned from beginning to end.",
      "un bostezo - yawn; bostezante - yawning, gaping"
    ],
    syn: [
      "aburrirse - to be bored"
    ]
  },
  95: {
    related: [
      "Al escuchar las buenas noticias, Alejandro botó de alegría. - Upon hearing the good news, Alexander jumped for joy.",
      "un bote - thrust, blow, jump, leap; la botadura - launching",
      "rebotar - to bend back, repel, bounce back, rebound",
      "un rebote - bounce, rebound; de rebote - indirectly"
    ],
    syn: [
      "lanzar - to throw, launch",
      "tirar - to throw"
    ]
  },
  96: {
    related: [
      "el bronce - bronze",
      "bronceado, bronceada - bronze-colored, sunburned, tanned",
      "broncearse - to tan, bronze oneself",
      "el bronceador - suntan lotion",
      "la bronceadura - bronzing",
      "bronquíneo, bronquínea - bronze"
    ],
    syn: [
      "tostarse - to tan, to turn brown",
      "tostar - to tan, toast"
    ],
    ant: [
      "palidecer - to turn pale (344)"
    ]
  },
  97: {
    pattern_notes: ["Irregular verb (Tenses 3 and 7)"],
    related: [
      "Me gusta la ciudad de Quito, en Ecuador; es un lugar que bulle de actividad. - I like the city of Quito, Ecuador; it's a place bustling with activity.",
      "el bullicio - noise, bustle; bullente - bubbling",
      "bulliciosamente - noisily; la bulla - bustle, noise, mob",
      "la ebullición - boiling; el punto de ebullición - boiling point",
      "un bullaje - noisy crowd"
    ],
    syn: [
      "burbujear - to bubble (54)",
      "hervir - to boil (370)"
    ]
  },
  98: {
    related: [
      "el burlador, la burladora - practical joker, jester; burlarse de alguien - to make fun of someone",
      "burlar a alguien - to deceive someone",
      "de burlas - for fun; hacer burla de - to make fun of",
      "la burlería - trick, mockery; una burla - jeer",
      "burlesco, burlesca - burlesque"
    ],
    syn: [
      "escarnecer - to ridicule (344)",
      "reírse - to laugh"
    ],
    ant: [
      "respetar - to respect (54)"
    ]
  },
  99: {
    pattern_notes: ["Regular -ar verb endings with spelling change: c becomes qu before e"],
    related: [
      "¿Qué busca Ud.? - What are you looking for?; la búsqueda - search",
      "Busco mis libros. - I'm looking for my books.; rebuscar - to search meticulously",
      "Busco a mi padre. - I'm looking for my father. Don't forget personal a before a person.",
      "el rebuscamiento - meticulous searching",
      "un buscador - search engine",
      "la busca, la buscada - research, search"
    ],
    syn: [
      "explorar - to explore (32)"
    ],
    ant: [
      "descubrir - to discover",
      "encontrar - to find",
      "hallar - to find",
      "perder - to lose"
    ]
  }
};

const CORE_NOTES_OVERRIDES = {
  ...CORE_NOTES_OVERRIDES_BASE,
  ...(window.CORE_NOTES_OVERRIDES || {}),
  ...(window.CORE_NOTES_MANUAL_FIXES || {})
};

let APP_STATE = loadState();
let CURRENT_VERB_KEY = APP_STATE.ui.selected_verb_key || null;
let ACTIVE_EDITOR = null;
let SAVE_TIMER = null;
let IMPORT_INPUT = null;
let CUSTOM_DATA = [];
let GLOBAL_FORM_FLOORS = null;
let GLOBAL_HEADER_FLOORS = null;
let CLICK_TIMER = null;
let ACTIVE_HELP_CONTEXT = null;
let COACH_SHOW_HELP = false;
let FILTER_DROPDOWNS = [];
const GROUP_CYCLE_ORDER = ["regular-ar", "regular-er", "regular-ir", "irregular", "other"];
let MAIN_CARD_RESIZE_OBSERVER = null;
let SIDEBAR_SYNC_RAF = 0;
let PRACTICE_PREVIOUS_FOCUS = null;
let PRACTICE_STATE = {
  selectedKeys: [...PRACTICE_DEFAULT_TENSE_KEYS],
  verbKey: "",
  verbKeys: [],
  setupBaseVerbKey: "",
  extraVerbSlots: [],
  inputs: {},
  statusByCell: {},
  summary: null,
  submitted: false,
  attempts: [],
  nextPatternFilter: "all",
  nextTagFilter: "all",
  tabOrder: "column",
  setupSkipsIntro: false,
  challengeWeekOverride: "",
  playerName: loadPracticePlayerName(),
  startedAtMs: 0,
  submittedAtMs: 0,
  durationMs: 0,
  onlineScoreStatus: "idle",
  onlineScoreMessage: "",
  onlineLeaderboard: null,
  onlineAttemptId: "",
  onlineAttemptToken: "",
  leaderboardStatus: "idle",
  leaderboardMessage: "",
  leaderboardData: null,
  combinedLeaderboardStatus: "idle",
  combinedLeaderboardMessage: "",
  combinedLeaderboardData: null,
  combinedLeaderboardRequestKey: "",
  combinedLeaderboardFilters: {
    verbSetEnabled: false,
    tenseSetEnabled: false,
    challengeWeek: "",
    playerName: "",
    verbKeys: [],
    selectedKeys: []
  },
  infinitiveGame: null,
  flashcardAccount: {
    playerName: "",
    passcode: "",
    sessionToken: "",
    authenticated: false,
    status: "idle",
    message: "",
    storage: "",
    created: false,
    lastSyncedAt: 0
  },
  flashcards: null,
  modalLocked: false
};

const SPANISH_CHAR_SHORTCUTS_BY_LETTER = {
  a: { char: "á", base: "a" },
  e: { char: "é", base: "e" },
  i: { char: "í", base: "i" },
  o: { char: "ó", base: "o" },
  u: { char: "ú", base: "u" },
  n: { char: "ñ", base: "n" }
};

const SPANISH_CHAR_SHORTCUTS_NUMPAD = {
  Numpad1: { char: "á", base: "a" },
  Numpad2: { char: "é", base: "e" },
  Numpad3: { char: "í", base: "i" },
  Numpad4: { char: "ó", base: "o" },
  Numpad5: { char: "ú", base: "u" },
  Numpad6: { char: "ñ", base: "n" },
  Numpad7: { char: "ü", base: "u" },
  Numpad8: { char: "¿", base: "" },
  Numpad9: { char: "¡", base: "" },
  Numpad0: { char: "Ñ", base: "n" }
};

const SPANISH_CHAR_SHORTCUTS_BY_CODE = {
  Semicolon: { char: "\u00f1", base: "n" }
};

PRONOUNS["2-sg"] = "t\u00fa";
PRONOUNS["3-sg"] = "\u00e9l";
IMPERATIVE_META.tu.label = "t\u00fa";

SPANISH_CHAR_SHORTCUTS_BY_LETTER.a.char = "\u00e1";
SPANISH_CHAR_SHORTCUTS_BY_LETTER.e.char = "\u00e9";
SPANISH_CHAR_SHORTCUTS_BY_LETTER.i.char = "\u00ed";
SPANISH_CHAR_SHORTCUTS_BY_LETTER.o.char = "\u00f3";
SPANISH_CHAR_SHORTCUTS_BY_LETTER.u.char = "\u00fa";
SPANISH_CHAR_SHORTCUTS_BY_LETTER.n.char = "\u00f1";

SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad1.char = "\u00e1";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad2.char = "\u00e9";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad3.char = "\u00ed";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad4.char = "\u00f3";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad5.char = "\u00fa";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad6.char = "\u00f1";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad7.char = "\u00fc";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad8.char = "\u00bf";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad9.char = "\u00a1";
SPANISH_CHAR_SHORTCUTS_NUMPAD.Numpad0.char = "\u00d1";

function normalize(s) {
  return window.IVC_TEXT.normalizeSearchText(s);
}

function normalizeForMatch(s) {
  return (s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

function normalizeUserCellInput(s) {
  return (s || "").replace(/\s+/g, " ").trim();
}

function normalizePracticeTypedValue(value) {
  return normalizeUserCellInput(value).replace(/^(\P{L}*)(\p{L})/u, (_, prefix, letter) => (
    `${prefix}${letter.toLocaleLowerCase("es-ES")}`
  ));
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function extractTenseNumber(key) {
  const n = parseInt((key.match(/^\d+/) || ["0"])[0], 10);
  return Number.isFinite(n) ? n : 0;
}

function getOrderedTenseKeys(obj) {
  return Object.keys(obj || {}).sort((a, b) => extractTenseNumber(a) - extractTenseNumber(b));
}

function getEnabledTenseKeys() {
  const keys = sanitizeEnabledTenseKeys(APP_STATE?.ui?.enabled_tense_keys);
  if (APP_STATE?.ui) APP_STATE.ui.enabled_tense_keys = keys;
  return keys;
}

function getEnabledTenseKeySet() {
  return new Set(getEnabledTenseKeys());
}

function isTenseSelectionEnabled(key) {
  return getEnabledTenseKeySet().has(String(key || ""));
}

function getSelectionKeyForCellKey(cellKey) {
  const key = String(cellKey || "");
  if (key === gerundCellKey()) return "gerund";
  if (key === participleCellKey()) return "participle";
  if (key.startsWith("i:")) return "imperative";
  const tenseMatch = key.match(/^s:(\d+):/);
  return tenseMatch ? tenseMatch[1] : "";
}

function isGuideKeyEnabled(guideKey) {
  const key = String(guideKey || "");
  return !key || isTenseSelectionEnabled(key);
}

function getGuideKeyFromContext(context) {
  if (!context) return null;
  if (context.guideKey) return context.guideKey;
  const tenseRaw = cleanText(context.tenseRaw || "");
  if (!tenseRaw) return null;
  if (/^gerund$/i.test(tenseRaw)) return "gerund";
  if (/^participle$/i.test(tenseRaw)) return "participle";
  if (/^imperative$/i.test(tenseRaw)) return "imperative";
  const num = String(extractTenseNumber(tenseRaw));
  return num !== "0" ? num : null;
}

function buildHelperContextFromButton(btn) {
  if (!btn) return null;
  const tenseRaw = cleanText(btn.dataset.tense || "");
  const guideKey = getGuideKeyFromContext({ tenseRaw });
  if (!guideKey) return null;
  return {
    guideKey,
    tenseRaw,
    person: btn.dataset.person || "",
    number: btn.dataset.number || "",
    cellKey: btn.dataset.cellKey || "",
    verbKey: btn.dataset.verbKey || CURRENT_VERB_KEY || ""
  };
}

function getDefaultHelperContextForVerb(verb) {
  if (!verb) return null;
  if (isTenseSelectionEnabled("gerund")) {
    return {
      guideKey: "gerund",
      tenseRaw: "Gerund",
      person: "",
      number: "",
      cellKey: gerundCellKey(),
      verbKey: verb._key
    };
  }
  if (isTenseSelectionEnabled("participle")) {
    return {
      guideKey: "participle",
      tenseRaw: "Participle",
      person: "",
      number: "",
      cellKey: participleCellKey(),
      verbKey: verb._key
    };
  }
  const firstSimpleKey = getOrderedTenseKeys(verb.simple || {})
    .find(k => isTenseSelectionEnabled(String(extractTenseNumber(k))));
  if (firstSimpleKey) {
    const num = extractTenseNumber(firstSimpleKey);
    return {
      guideKey: String(num || 1),
      tenseRaw: firstSimpleKey,
      person: "1",
      number: "sg",
      cellKey: tenseCellKey(num || 1, "sg", 0),
      verbKey: verb._key
    };
  }
  const firstCompoundKey = getOrderedTenseKeys(verb.compound || {})
    .find(k => isTenseSelectionEnabled(String(extractTenseNumber(k))));
  if (firstCompoundKey) {
    const num = extractTenseNumber(firstCompoundKey);
    return {
      guideKey: String(num || 8),
      tenseRaw: firstCompoundKey,
      person: "1",
      number: "sg",
      cellKey: tenseCellKey(num || 8, "sg", 0),
      verbKey: verb._key
    };
  }
  if (isTenseSelectionEnabled("imperative")) {
    return {
      guideKey: "imperative",
      tenseRaw: "Imperative",
      person: "2",
      number: "sg",
      cellKey: imperativeCellKey("tu"),
      verbKey: verb._key
    };
  }
  return null;
}

function getActivePronounLabel(context) {
  if (!context) return "";
  const guideKey = getGuideKeyFromContext(context);
  if (guideKey === "imperative") {
    const slot = (context.cellKey || "").split(":")[1];
    const meta = IMPERATIVE_META[slot];
    return meta ? meta.label : "imperative";
  }
  if (guideKey === "gerund") return "gerund";
  if (guideKey === "participle") return "participle";
  const pKey = `${context.person || ""}-${context.number || ""}`;
  return PRONOUNS[pKey] || "";
}

function getVerbEndingGroup(verb) {
  const infinitive = cleanText(verb?.infinitive || "").toLowerCase();
  if (infinitive.endsWith("ar")) return "ar";
  if (infinitive.endsWith("er")) return "er";
  if (infinitive.endsWith("ir")) return "ir";
  return "";
}

function renderFormulaRows(rows, activeKey = "") {
  return rows.map(row => {
    const isActive = !!row.key && row.key === activeKey;
    const body = row.right
      ? `
        <span class="helperFormulaParts">
          <span>${escapeHtml(row.left || "")}</span>
          <span>${escapeHtml(row.right || "")}</span>
        </span>
      `
      : `<span>${escapeHtml(row.text || row.left || "")}</span>`;
    return `
      <div class="helperFormulaRow ${isActive ? "helperFormulaRow--active" : ""}">
        <span class="helperFormulaLabel">${escapeHtml(row.label)}:</span>
        ${body}
      </div>
    `;
  }).join("");
}

function renderFormulaStack(intro, rows, activeKey = "", note = "") {
  return `
    <div class="helperFormula helperFormulaStack">
      ${intro ? `<div class="helperFormulaIntro">${escapeHtml(intro)}</div>` : ""}
      ${renderFormulaRows(rows, activeKey)}
      ${note ? `<div class="helperFormulaNote">${escapeHtml(note)}</div>` : ""}
    </div>
  `;
}

function renderBuildPatternMarkup(guideKey, guide, verb) {
  const build = cleanText(guide?.build || "");
  const verbEnding = getVerbEndingGroup(verb);

  if (guideKey === "gerund") {
    return renderFormulaStack(
      "Infinitive stem + gerund ending",
      [
        { key: "ar", label: "-ar", text: "-ando" },
        { key: "er", label: "-er", text: "-iendo" },
        { key: "ir", label: "-ir", text: "-iendo" }
      ],
      verbEnding,
      "Common irregulars include yendo, diciendo, and durmiendo."
    );
  }

  if (guideKey === "participle") {
    return renderFormulaStack(
      "Infinitive stem + past participle ending",
      [
        { key: "ar", label: "-ar", text: "-ado" },
        { key: "er", label: "-er", text: "-ido" },
        { key: "ir", label: "-ir", text: "-ido" }
      ],
      verbEnding,
      "Compound tenses use haber + this participle."
    );
  }

  if (guideKey === "imperative") {
    return renderFormulaStack(
      "Command forms by person",
      [
        { label: "t\u00fa", left: "3rd-person present", right: "negative: present subjunctive" },
        { label: "usted", text: "present subjunctive" },
        { label: "nos.", text: "present subjunctive" },
        { label: "vos.", left: "infinitive - r + d", right: "negative: present subjunctive" },
        { label: "uds.", text: "present subjunctive" }
      ],
      "",
      "There is no standard yo command form."
    );
  }

  if (guideKey === "1") {
    return renderFormulaStack(
      "Stem + present endings",
      [
        { key: "ar", label: "-ar", left: "o/as/a/", right: "amos/\u00e1is/an" },
        { key: "er", label: "-er", left: "o/es/e/", right: "emos/\u00e9is/en" },
        { key: "ir", label: "-ir", left: "o/es/e/", right: "imos/\u00eds/en" }
      ],
      verbEnding
    );
  }

  if (guideKey === "2") {
    return renderFormulaStack(
      "Stem + imperfect endings",
      [
        { key: "ar", label: "-ar", left: "aba/abas/aba/", right: "\u00e1bamos/abais/aban" },
        { key: "er", label: "-er", left: "\u00eda/\u00edas/\u00eda/", right: "\u00edamos/\u00edais/\u00edan" },
        { key: "ir", label: "-ir", left: "\u00eda/\u00edas/\u00eda/", right: "\u00edamos/\u00edais/\u00edan" }
      ],
      verbEnding
    );
  }

  if (guideKey === "3") {
    return renderFormulaStack(
      "Stem + preterite endings",
      [
        { key: "ar", label: "-ar", left: "\u00e9/aste/\u00f3/", right: "amos/asteis/aron" },
        { key: "er", label: "-er", left: "\u00ed/iste/i\u00f3/", right: "imos/isteis/ieron" },
        { key: "ir", label: "-ir", left: "\u00ed/iste/i\u00f3/", right: "imos/isteis/ieron" }
      ],
      verbEnding
    );
  }

  if (guideKey === "4") {
    return renderFormulaStack(
      "Full infinitive + future endings",
      [
        { key: "ar", label: "-ar", left: "\u00e9/\u00e1s/\u00e1/", right: "emos/\u00e9is/\u00e1n" },
        { key: "er", label: "-er", left: "\u00e9/\u00e1s/\u00e1/", right: "emos/\u00e9is/\u00e1n" },
        { key: "ir", label: "-ir", left: "\u00e9/\u00e1s/\u00e1/", right: "emos/\u00e9is/\u00e1n" }
      ],
      verbEnding,
      "All infinitives take the same future endings."
    );
  }

  if (guideKey === "5") {
    return renderFormulaStack(
      "Full infinitive + conditional endings",
      [
        { key: "ar", label: "-ar", left: "\u00eda/\u00edas/\u00eda/", right: "\u00edamos/\u00edais/\u00edan" },
        { key: "er", label: "-er", left: "\u00eda/\u00edas/\u00eda/", right: "\u00edamos/\u00edais/\u00edan" },
        { key: "ir", label: "-ir", left: "\u00eda/\u00edas/\u00eda/", right: "\u00edamos/\u00edais/\u00edan" }
      ],
      verbEnding,
      "All infinitives take the same conditional endings."
    );
  }

  if (guideKey === "6") {
    return renderFormulaStack(
      "Yo-present stem + subjunctive endings",
      [
        { key: "ar", label: "-ar", left: "e/es/e/", right: "emos/\u00e9is/en" },
        { key: "er", label: "-er", left: "a/as/a/", right: "amos/\u00e1is/an" },
        { key: "ir", label: "-ir", left: "a/as/a/", right: "amos/\u00e1is/an" }
      ],
      verbEnding,
      "Present subjunctive flips the theme vowel from the indicative."
    );
  }

  if (guideKey === "7") {
    return renderFormulaStack(
      "Ellos preterite stem (minus -ron) + endings",
      [
        { label: "-ra", left: "ra/ras/ra/", right: "ramos/rais/ran" },
        { label: "-se", left: "se/ses/se/", right: "semos/seis/sen" }
      ],
      "",
      "Use either the -ra or the -se series."
    );
  }

  if (guideKey === "8") {
    return `
      ${renderFormulaStack(
        "Present haber + past participle",
        [
          { label: "haber", left: "he/has/ha", right: "hemos/hab\u00e9is/han" },
          { key: "ar", label: "-ar", text: "-ado" },
          { key: "er", label: "-er", text: "-ido" },
          { key: "ir", label: "-ir", text: "-ido" }
        ],
        verbEnding
      )}
    `;
  }

  if (guideKey === "9") {
    return renderFormulaStack(
      "Imperfect haber + past participle",
      [
        { label: "haber", left: "hab\u00eda/hab\u00edas/hab\u00eda", right: "hab\u00edamos/hab\u00edais/hab\u00edan" },
        { key: "ar", label: "-ar", text: "-ado" },
        { key: "er", label: "-er", text: "-ido" },
        { key: "ir", label: "-ir", text: "-ido" }
      ],
      verbEnding
    );
  }

  if (guideKey === "10") {
    return renderFormulaStack(
      "Preterite haber + past participle",
      [
        { label: "haber", left: "hube/hubiste/hubo", right: "hubimos/hubisteis/hubieron" },
        { key: "ar", label: "-ar", text: "-ado" },
        { key: "er", label: "-er", text: "-ido" },
        { key: "ir", label: "-ir", text: "-ido" }
      ],
      verbEnding
    );
  }

  if (guideKey === "11") {
    return renderFormulaStack(
      "Future haber + past participle",
      [
        { label: "haber", left: "habr\u00e9/habr\u00e1s/habr\u00e1", right: "habremos/habr\u00e9is/habr\u00e1n" },
        { key: "ar", label: "-ar", text: "-ado" },
        { key: "er", label: "-er", text: "-ido" },
        { key: "ir", label: "-ir", text: "-ido" }
      ],
      verbEnding
    );
  }

  if (guideKey === "12") {
    return renderFormulaStack(
      "Conditional haber + past participle",
      [
        { label: "haber", left: "habr\u00eda/habr\u00edas/habr\u00eda", right: "habr\u00edamos/habr\u00edais/habr\u00edan" },
        { key: "ar", label: "-ar", text: "-ado" },
        { key: "er", label: "-er", text: "-ido" },
        { key: "ir", label: "-ir", text: "-ido" }
      ],
      verbEnding
    );
  }

  if (guideKey === "13") {
    return renderFormulaStack(
      "Present subjunctive haber + past participle",
      [
        { label: "haber", left: "haya/hayas/haya", right: "hayamos/hay\u00e1is/hayan" },
        { key: "ar", label: "-ar", text: "-ado" },
        { key: "er", label: "-er", text: "-ido" },
        { key: "ir", label: "-ir", text: "-ido" }
      ],
      verbEnding
    );
  }

  if (guideKey === "14") {
    return `
      <div class="helperFormula helperFormulaStack">
        <div class="helperFormulaIntro">Imperfect subjunctive haber + past participle</div>
        ${renderFormulaRows([
          { label: "-ra", left: "hubiera/hubieras/hubiera", right: "hubi\u00e9ramos/hubierais/hubieran" },
          { label: "-se", left: "hubiese/hubieses/hubiese", right: "hubi\u00e9semos/hubieseis/hubiesen" },
          { key: "ar", label: "-ar", text: "-ado" },
          { key: "er", label: "-er", text: "-ido" },
          { key: "ir", label: "-ir", text: "-ido" }
        ], verbEnding)}
      </div>
    `;
  }

  return `<div class="helperFormula">${escapeHtml(build)}</div>`;
}

function renderTenseHelper(context) {
  const host = document.getElementById("tenseHelper");
  if (!host) return;

  const topRow = `
    <div class="helperTopRow">
      <div class="helperEyebrow">${COACH_SHOW_HELP ? "App guide" : "Tense Coach"}</div>
      <button type="button" class="close" id="coachToggleHelp">${COACH_SHOW_HELP ? "Tense coach" : "Full guide"}</button>
    </div>
  `;
  const bindHelpToggle = () => {
    const btn = document.getElementById("coachToggleHelp");
    if (!btn) return;
    btn.addEventListener("click", () => {
      COACH_SHOW_HELP = !COACH_SHOW_HELP;
      renderTenseHelper(ACTIVE_HELP_CONTEXT || context || null);
    });
  };

  if (COACH_SHOW_HELP) {
    host.innerHTML = `
      ${topRow}
      <div class="helperTitle">How to use this trainer</div>
      <div class="helperMeta">Use the activity buttons above to choose a mode, and use the main table for reference, patterns, and tense guidance.</div>
      <div class="helperCue">Select a conjugation cell to resume tense guidance.</div>
      <div class="helperPanel">
        <div class="helperSectionTitle">Core workflow</div>
        <ul class="helperList">
          <li>The current Essential 55 weekly intro opens on load, then continues to conjugation practice setup.</li>
          <li>Choose a player, press Start, then fill the selected forms.</li>
          <li>Double-space, Enter, or Tab moves through practice answer boxes.</li>
          <li>Submit scores the attempt and adds it to the matching online leaderboard group.</li>
          <li>Open Leaderboards above to view scores and filter them by player, verbs, tenses, or challenge week.</li>
          <li>Use the main verb table to inspect forms, irregular highlights, and tense guidance.</li>
        </ul>
      </div>
      <div class="helperPanel">
        <div class="helperSectionTitle">Color feedback</div>
        <ul class="helperList">
          <li>White: correct answer.</li>
          <li>Orange: very close (usually accent/character mismatch).</li>
          <li>Purple: incorrect answer.</li>
          <li>Red-orange while typing: edited draft not yet checked.</li>
        </ul>
      </div>
      <div class="helperPanel">
        <div class="helperSectionTitle">Practice input</div>
        <ul class="helperList">
          <li>Double-space moves to the next practice answer box.</li>
          <li>Capitalized first letters are normalized to lowercase before scoring.</li>
          <li>Accent differences are shown separately from fully wrong answers.</li>
        </ul>
      </div>
      <div class="helperPanel">
        <div class="helperSectionTitle">Spanish characters</div>
        <ul class="helperList">
          <li>Ctrl/Cmd+Shift+A / E / I / O / U -> á / é / í / ó / ú.</li>
          <li>Ctrl/Cmd+Shift+N -> ñ. Ctrl/Cmd+Shift+; also works if your browser catches N.</li>
          <li>Ctrl/Cmd+Shift+Numpad1..0 -> á, é, í, ó, ú, ñ, ü, ¿, ¡, Ñ.</li>
          <li>On Mac keyboards, native Option accent shortcuts also work in normal text fields.</li>
        </ul>
      </div>
      <div class="helperPanel">
        <div class="helperSectionTitle">Useful tip</div>
        <div class="helperCue">Use search + filters in the left panel to isolate a verb pattern, then start practice from the selected verb or weekly challenge.</div>
      </div>
    `;
    bindHelpToggle();
    return;
  }

  const guideKey = getGuideKeyFromContext(context);
  const guide = guideKey ? TENSE_HELP_CONTENT[guideKey] : null;
  if (!guide) {
    host.innerHTML = `
      ${topRow}
      <div class="helperTitle">Select a conjugation cell</div>
      <div class="helperMeta">The panel updates with usage and pattern notes for your active tense.</div>
      <div class="helperPanel">
        <div class="helperSectionTitle">Quick use</div>
        <ul class="helperList">
          <li>Single-click any form cell to enter edit mode.</li>
          <li>Tab moves to the next cell in conjugation order.</li>
          <li>Use conjugation practice for scored testing and the main table for reference.</li>
        </ul>
      </div>
      <div class="helperSource">Source references: 501 Spanish Verbs, Sec. 1 and Sec. 6.</div>
    `;
    bindHelpToggle();
    return;
  }

  const pronoun = getActivePronounLabel(context);
  const activeMeta = pronoun ? `Active cell: ${pronoun}` : "Active focus";
  const details = TENSE_HELP_DETAILS[guideKey] || {};
  const englishMap = details.english_map || [];
  const examples = details.examples || [];
  const pitfalls = details.pitfalls || [];
  const currentVerb = findVerbByKey(context?.verbKey || CURRENT_VERB_KEY);
  host.innerHTML = `
    ${topRow}
    <div class="helperTitle">${escapeHtml(guide.title)}</div>
    <div class="helperMeta">${escapeHtml(activeMeta)}</div>
    <div class="helperPanel">
      <div class="helperSectionTitle">When to use</div>
      <ul class="helperList">
        ${(guide.usage || []).map(item => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
    ${englishMap.length ? `
    <div class="helperPanel">
      <div class="helperSectionTitle">English mapping</div>
      <ul class="helperList">
        ${englishMap.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
    ` : ""}
    ${examples.length ? `
    <div class="helperPanel">
      <div class="helperSectionTitle">Example links</div>
      <ul class="helperList">
        ${examples.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
    ` : ""}
    ${pitfalls.length ? `
    <div class="helperPanel">
      <div class="helperSectionTitle">Common pitfalls</div>
      <ul class="helperList">
        ${pitfalls.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
    ` : ""}
    <div class="helperPanel">
      <div class="helperSectionTitle">Quick cue</div>
      <div class="helperCue">${escapeHtml(guide.cue || "")}</div>
    </div>
    <div class="helperPanel">
      <div class="helperSectionTitle">Build pattern</div>
      ${renderBuildPatternMarkup(guideKey, guide, currentVerb)}
    </div>
    <div class="helperSource">${escapeHtml(guide.source || "")}</div>
  `;
  bindHelpToggle();
}

function applyActiveTenseHighlight(context) {
  const root = document.getElementById("detail");
  if (!root) return;
  root.querySelectorAll(".activeTenseHighlight").forEach(el => el.classList.remove("activeTenseHighlight"));
  const guideKey = getGuideKeyFromContext(context);
  if (!guideKey) return;

  let target = null;
  if (guideKey === "gerund") {
    target = root.querySelector(".chipLabel--gerund");
  } else if (guideKey === "participle") {
    target = root.querySelector(".chipLabel--participle");
  } else if (guideKey === "imperative") {
    target = root.querySelector(".imperativePanel .tenseTitle");
  } else {
    target = root.querySelector(`details.tnum-${guideKey} .tenseTitle`);
  }
  if (target) target.classList.add("activeTenseHighlight");
}

function setActiveHelperContext(context, forceRender) {
  if (!context) return;
  const normalized = {
    guideKey: getGuideKeyFromContext(context) || "",
    tenseRaw: cleanText(context.tenseRaw || ""),
    person: context.person || "",
    number: context.number || "",
    cellKey: context.cellKey || "",
    verbKey: context.verbKey || CURRENT_VERB_KEY || ""
  };
  const same =
    !forceRender &&
    ACTIVE_HELP_CONTEXT &&
    ACTIVE_HELP_CONTEXT.guideKey === normalized.guideKey &&
    ACTIVE_HELP_CONTEXT.tenseRaw === normalized.tenseRaw &&
    ACTIVE_HELP_CONTEXT.person === normalized.person &&
    ACTIVE_HELP_CONTEXT.number === normalized.number &&
    ACTIVE_HELP_CONTEXT.cellKey === normalized.cellKey &&
    ACTIVE_HELP_CONTEXT.verbKey === normalized.verbKey;
  if (same) return;
  ACTIVE_HELP_CONTEXT = normalized;
  renderTenseHelper(ACTIVE_HELP_CONTEXT);
  applyActiveTenseHighlight(ACTIVE_HELP_CONTEXT);
}

function clearActiveTenseSelection() {
  ACTIVE_HELP_CONTEXT = null;
  COACH_SHOW_HELP = true;
  const root = document.getElementById("detail");
  if (root) {
    root.querySelectorAll(".activeTenseHighlight").forEach(el => el.classList.remove("activeTenseHighlight"));
  }
  renderTenseHelper(null);
}

function tenseCellKey(tenseNum, number, rowIndex) {
  return `s:${tenseNum}:${number}:${rowIndex}`;
}

function gerundCellKey() {
  return "h:gerund";
}

function participleCellKey() {
  return "h:participle";
}

function imperativeCellKey(slot) {
  return `i:${slot}`;
}

function splitSynAntLine(line) {
  const synMatch = line.match(/(?:^|\s)Syn\.\:\s*(.*?)(?=\s+Ant\.\:|$)/i);
  const antMatch = line.match(/(?:^|\s)Ant\.\:\s*(.*)$/i);
  return {
    syn: synMatch ? synMatch[1].split(/\s*;\s*/).map(x => x.trim()).filter(Boolean) : [],
    ant: antMatch ? antMatch[1].split(/\s*;\s*/).map(x => x.trim()).filter(Boolean) : []
  };
}

function cleanText(input) {
  let out = (input || "").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
  if (!out) return "";

  const replacements = [
    ["â€™", "’"], ["â€˜", "‘"], ["â€œ", "“"], ["â€", "”"],
    ["â€“", "–"], ["â€”", "—"], ["â€¦", "…"], ["â€¢", "•"],
    ["Â¿", "¿"], ["Â¡", "¡"], ["Â«", "«"], ["Â»", "»"],
    ["Ã¡", "á"], ["Ã©", "é"], ["Ã­", "í"], ["Ã³", "ó"], ["Ãº", "ú"],
    ["Ã", "Á"], ["Ã‰", "É"], ["Ã", "Í"], ["Ã“", "Ó"], ["Ãš", "Ú"],
    ["Ã±", "ñ"], ["Ã‘", "Ñ"], ["Ã¼", "ü"], ["Ãœ", "Ü"], ["Â", ""]
  ];
  replacements.forEach(([bad, good]) => {
    out = out.split(bad).join(good);
  });

  return out
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([¿¡])\s+/g, "$1")
    .trim();
}

function isLikelyEditorialNote(line) {
  const t = normalize(line || "");
  return (
    /^an essential\b/.test(t) ||
    /^can'?t (find|remember)\b/.test(t) ||
    /^\d+\s+verb\b/.test(t) ||
    /^sentences using\b/.test(t) ||
    /^words and expressions related to (this|these) verb/.test(t) ||
    /^proverb(s)?\b/.test(t) ||
    /^[a-z]+(?:\/[a-z]+)?$/.test(t)
  );
}

function extractInlineSynAnt(line) {
  const text = cleanText(line);
  const markers = [...text.matchAll(/\b(Syn|Ant)\.\:\s*/gi)];
  if (!markers.length) return { rest: text, syn: [], ant: [] };

  const syn = [];
  const ant = [];
  const rest = cleanText(text.slice(0, markers[0].index));
  markers.forEach((m, idx) => {
    const label = (m[1] || "").toLowerCase();
    const start = (m.index ?? 0) + m[0].length;
    const end = idx + 1 < markers.length ? (markers[idx + 1].index ?? text.length) : text.length;
    const segment = cleanText(text.slice(start, end).replace(/^[-–—:;\s]+/, ""));
    if (!segment) return;
    const parts = segment.split(/\s*;\s*/).map(cleanText).filter(Boolean);
    if (label === "syn") syn.push(...parts);
    if (label === "ant") ant.push(...parts);
  });
  return { rest, syn, ant };
}

function splitReadableNoteLine(line) {
  const cleaned = cleanText(line);
  if (!cleaned) return [];

  const rows = [];
  const push = (text) => {
    const t = cleanText(text);
    if (t) rows.push(t);
  };

  cleaned.split(/\t+/).forEach(part => {
    const p = cleanText(part);
    if (!p) return;
    if (p.includes(";")) {
      p.split(/\s*;\s*/).forEach(push);
      return;
    }
    if (p.includes(" / ") && p.length > 90) {
      p.split(/\s+\/\s+/).forEach(push);
      return;
    }
    if (p.length > 120) {
      const sentenceParts = p.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/);
      if (sentenceParts.length > 1) {
        sentenceParts.forEach(push);
        return;
      }
    }
    push(p);
  });
  return rows;
}

function dedupeTextRows(rows) {
  const out = [];
  const seen = new Set();
  (rows || []).forEach(row => {
    const value = cleanText(row);
    const key = normalize(value);
    if (!value || seen.has(key)) return;
    seen.add(key);
    out.push(value);
  });
  return out;
}

function parseImperativeLines(lines) {
  const cleaned = (lines || []).map(line => (line || "").trim()).filter(Boolean);
  const pairParts = cleaned[1]
    ? cleaned[1].split(/\s+(?=[^\s;]+;\s*no\s+)/).map(part => part.trim()).filter(Boolean)
    : [];
  const lowerMatch = cleaned[2] ? cleaned[2].match(/^(.*\S)\s+(\S+)$/) : null;
  return {
    nosotros: cleaned[0] ? cleaned[0].replace(/^[-—]\s*/, "").trim() : "",
    tu: pairParts[0] || "",
    vosotros: pairParts[1] || "",
    usted: lowerMatch ? lowerMatch[1].trim() : (cleaned[2] || ""),
    ustedes: lowerMatch ? lowerMatch[2].trim() : ""
  };
}

function normalizeVerbRecord(v) {
  v.infinitive = cleanText(v.infinitive);
  v.meaning_en = cleanText(v.meaning_en);
  v.gerund = cleanText(v.gerund);
  v.past_participle = cleanText(v.past_participle);
  v.pattern_notes = dedupeTextRows((v.pattern_notes || []).flatMap(splitReadableNoteLine));

  const rawImperative = (v.imperative || []).map(line => cleanText(line)).filter(Boolean);
  const imperativeLines = rawImperative.slice(0, 3);
  const extras = {
    syn: [...(v.extras?.syn || [])].map(cleanText).filter(Boolean),
    ant: [...(v.extras?.ant || [])].map(cleanText).filter(Boolean),
    related: [...(v.extras?.related || [])].map(cleanText).filter(Boolean)
  };

  rawImperative.slice(3).forEach(line => {
    if (/(?:^|\s)(?:Syn|Ant)\.\:/i.test(line)) {
      const parsed = splitSynAntLine(line);
      extras.syn.push(...parsed.syn.map(cleanText));
      extras.ant.push(...parsed.ant.map(cleanText));
      return;
    }
    extras.related.push(line);
  });

  const related = [];
  const syn = [...extras.syn];
  const ant = [...extras.ant];
  extras.related.forEach(line => {
    const extracted = extractInlineSynAnt(line);
    if (extracted.syn.length) syn.push(...extracted.syn);
    if (extracted.ant.length) ant.push(...extracted.ant);
    if (extracted.rest && !isLikelyEditorialNote(extracted.rest)) {
      related.push(...splitReadableNoteLine(extracted.rest));
    }
  });

  v.extras = {
    related: dedupeTextRows(related),
    syn: dedupeTextRows(syn.flatMap(splitReadableNoteLine)),
    ant: dedupeTextRows(ant.flatMap(splitReadableNoteLine))
  };
  v.imperative_raw = rawImperative;
  v.imperative = imperativeLines;
  v.imperativeParsed = parseImperativeLines(imperativeLines);

  Object.entries(v.simple || {}).forEach(([tenseKey, tenseTable]) => {
    ["singular", "plural"].forEach(numKey => {
      tenseTable[numKey] = (tenseTable[numKey] || []).map(cleanText);
    });
    const cleanKey = cleanText(tenseKey);
    if (cleanKey !== tenseKey) {
      v.simple[cleanKey] = tenseTable;
      delete v.simple[tenseKey];
    }
  });

  Object.entries(v.compound || {}).forEach(([tenseKey, tenseTable]) => {
    ["singular", "plural"].forEach(numKey => {
      tenseTable[numKey] = (tenseTable[numKey] || []).map(cleanText);
    });
    const cleanKey = cleanText(tenseKey);
    if (cleanKey !== tenseKey) {
      v.compound[cleanKey] = tenseTable;
      delete v.compound[tenseKey];
    }
  });

  return v;
}

function applyCoreNotesOverride(v) {
  const idNum = Number(v?.id);
  const override = CORE_NOTES_OVERRIDES[idNum];
  if (!override) return v;
  if (Array.isArray(override.pattern_notes)) {
    v.pattern_notes = override.pattern_notes.map(cleanText).filter(Boolean);
  }
  if (!v.extras || typeof v.extras !== "object") {
    v.extras = { related: [], syn: [], ant: [] };
  }
  if (Array.isArray(override.related)) {
    v.extras.related = override.related.map(cleanText).filter(Boolean);
  }
  if (Array.isArray(override.syn)) {
    v.extras.syn = override.syn.map(cleanText).filter(Boolean);
  }
  if (Array.isArray(override.ant)) {
    v.extras.ant = override.ant.map(cleanText).filter(Boolean);
  }
  return v;
}

function sanitizeEnabledTenseKeys(keys) {
  if (Array.isArray(keys) && hasSameTenseKeySet(keys, LEGACY_BEGINNER_TENSE_KEYS)) {
    return [...DEFAULT_BEGINNER_TENSE_KEYS];
  }
  const source = Array.isArray(keys) ? keys : DEFAULT_BEGINNER_TENSE_KEYS;
  const allowed = new Set(TENSE_SELECTION_ALL_KEYS);
  const out = [];
  source.forEach(key => {
    const value = String(key || "");
    if (!allowed.has(value) || out.includes(value)) return;
    out.push(value);
  });
  return out.length ? out : [...DEFAULT_BEGINNER_TENSE_KEYS];
}

function hasSameTenseKeySet(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const aSet = new Set(a.map(key => String(key || "")));
  const bSet = new Set(b.map(key => String(key || "")));
  if (aSet.size !== bSet.size) return false;
  return Array.from(aSet).every(key => bSet.has(key));
}

function coerceState(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    version: 1,
    custom_verbs: Array.isArray(src.custom_verbs) ? src.custom_verbs : [],
    drafts: src.drafts && typeof src.drafts === "object" ? src.drafts : {},
    check_results: src.check_results && typeof src.check_results === "object" ? src.check_results : {},
    pending_queue: Array.isArray(src.pending_queue) ? src.pending_queue : [],
    snapshots: Array.isArray(src.snapshots) ? src.snapshots : [],
    ui: {
      selected_verb_key: src.ui?.selected_verb_key || null,
      search_text: src.ui?.search_text || "",
      pattern_filter: src.ui?.pattern_filter || "all",
      tag_filter: src.ui?.tag_filter || "all",
      enabled_tense_keys: sanitizeEnabledTenseKeys(src.ui?.enabled_tense_keys)
    },
    seed_imported: {
      slang12: !!src.seed_imported?.slang12
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return deepClone(DEFAULT_STATE);
    return coerceState(JSON.parse(raw));
  } catch {
    return deepClone(DEFAULT_STATE);
  }
}

function saveStateNow() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(coerceState(APP_STATE)));
  } catch {
    // ignore localStorage write issues
  }
}

function scheduleSave() {
  clearTimeout(SAVE_TIMER);
  SAVE_TIMER = setTimeout(saveStateNow, 120);
}

function withVerbIdentity(v, source) {
  const idNum = Number(v.id);
  v._source = source;
  v._key = source === "core"
    ? `core:${idNum}`
    : source === "example"
      ? `example:${idNum}`
      : `custom:${idNum}`;
  return v;
}

const CORE_DATA = BASE_DATA.map(v => withVerbIdentity(applyCoreNotesOverride(normalizeVerbRecord(v)), "core"));
const CORE_BY_KEY = new Map(CORE_DATA.map(v => [v._key, v]));
const EXAMPLE_DATA = ENDING_EXAMPLE_SPECS.map(buildEndingExampleVerb).filter(Boolean);
const EXAMPLE_BY_KEY = new Map(EXAMPLE_DATA.map(v => [v._key, v]));
const SIMPLE_TENSE_KEYS = getOrderedTenseKeys(CORE_DATA[0]?.simple || {});
const COMPOUND_TENSE_KEYS = getOrderedTenseKeys(CORE_DATA[0]?.compound || {});

function createBlankTenseSet(keys) {
  const out = {};
  (keys || []).forEach(k => {
    out[k] = { singular: ["", "", ""], plural: ["", "", ""] };
  });
  return out;
}

function stripCustomForState(v) {
  return {
    id: Number(v.id),
    infinitive: v.infinitive || "",
    meaning_en: v.meaning_en || "",
    gerund: v.gerund || "",
    past_participle: v.past_participle || "",
    pattern_notes: Array.isArray(v.pattern_notes) ? v.pattern_notes : [],
    simple: v.simple || createBlankTenseSet(SIMPLE_TENSE_KEYS),
    compound: v.compound || createBlankTenseSet(COMPOUND_TENSE_KEYS),
    imperative: Array.isArray(v.imperative) ? v.imperative : ["", "", ""],
    extras: v.extras || { related: [], syn: [], ant: [] },
    model_verb_ref: v.model_verb_ref || "",
    answer_key: v.answer_key && typeof v.answer_key === "object" ? v.answer_key : {},
    key_confidence: typeof v.key_confidence === "number" ? v.key_confidence : null,
    key_needs_review: !!v.key_needs_review,
    source_tag: v.source_tag || "user",
    locked: !!v.locked,
    created_at: v.created_at || new Date().toISOString(),
    updated_at: v.updated_at || new Date().toISOString(),
    finalized_at: v.finalized_at || null
  };
}

function hydrateCustomVerb(raw) {
  if (!raw || typeof raw !== "object") return null;
  const v = normalizeVerbRecord({
    id: Number(raw.id),
    infinitive: raw.infinitive || "",
    meaning_en: raw.meaning_en || "",
    gerund: raw.gerund || "",
    past_participle: raw.past_participle || "",
    pattern_notes: Array.isArray(raw.pattern_notes) ? raw.pattern_notes : [],
    simple: raw.simple || createBlankTenseSet(SIMPLE_TENSE_KEYS),
    compound: raw.compound || createBlankTenseSet(COMPOUND_TENSE_KEYS),
    imperative: Array.isArray(raw.imperative) ? raw.imperative : ["", "", ""],
    extras: raw.extras || { related: [], syn: [], ant: [] }
  });
  if (!v.infinitive) return null;
  v.model_verb_ref = raw.model_verb_ref || "";
  v.answer_key = raw.answer_key && typeof raw.answer_key === "object" ? raw.answer_key : {};
  v.key_confidence = typeof raw.key_confidence === "number" ? raw.key_confidence : null;
  v.key_needs_review = !!raw.key_needs_review;
  v.source_tag = raw.source_tag || "user";
  v.locked = !!raw.locked;
  v.created_at = raw.created_at || new Date().toISOString();
  v.updated_at = raw.updated_at || new Date().toISOString();
  v.finalized_at = raw.finalized_at || null;
  return withVerbIdentity(v, "custom");
}

function hydrateCustomData() {
  CUSTOM_DATA = (APP_STATE.custom_verbs || []).map(hydrateCustomVerb).filter(Boolean);
  APP_STATE.custom_verbs = CUSTOM_DATA.map(stripCustomForState);
}

function persistCustomData() {
  APP_STATE.custom_verbs = CUSTOM_DATA.map(stripCustomForState);
  scheduleSave();
}

function replaceStemWithEndingDash(value, stem) {
  const text = cleanText(value);
  if (!text || !stem) return text;
  return text.replace(new RegExp(escapeRegExp(stem), "gi"), "-");
}

function buildEndingExampleTenseSet(source, stem) {
  const out = {};
  Object.entries(source || {}).forEach(([tenseKey, tenseTable]) => {
    out[tenseKey] = {
      singular: (tenseTable.singular || []).map(form => replaceStemWithEndingDash(form, stem)),
      plural: (tenseTable.plural || []).map(form => replaceStemWithEndingDash(form, stem))
    };
  });
  return out;
}

function buildEndingExampleVerb(spec) {
  const model = CORE_DATA.find(verb => normalize(verb.infinitive) === normalize(spec.model));
  if (!model) return null;

  const v = deepClone(model);
  v.id = spec.id;
  v.infinitive = spec.infinitive;
  v.meaning_en = spec.meaning_en;
  v.gerund = replaceStemWithEndingDash(model.gerund, spec.stem);
  v.past_participle = replaceStemWithEndingDash(model.past_participle, spec.stem);
  v.pattern_notes = [spec.pattern_note];
  v.simple = buildEndingExampleTenseSet(model.simple, spec.stem);
  v.compound = buildEndingExampleTenseSet(model.compound, spec.stem);
  v.imperative = (model.imperative || []).map(line => replaceStemWithEndingDash(line, spec.stem));
  v.imperative_raw = [...v.imperative];
  v.imperativeParsed = parseImperativeLines(v.imperative);
  v.extras = {
    related: ["Stem hidden so only the regular ending pattern is visible."],
    syn: [],
    ant: []
  };
  v.source_tag = "ending_example";
  v.model_verb_ref = model._key;
  return withVerbIdentity(v, "example");
}

hydrateCustomData();
autoBackfillMissingCustomPatternNotes();
autoGenerateMissingCustomAnswerKeys();

function getAllVerbs() {
  return [...CORE_DATA, ...EXAMPLE_DATA, ...CUSTOM_DATA];
}

function findVerbByKey(key) {
  if (!key) return null;
  if (CORE_BY_KEY.has(key)) return CORE_BY_KEY.get(key);
  if (EXAMPLE_BY_KEY.has(key)) return EXAMPLE_BY_KEY.get(key);
  return CUSTOM_DATA.find(v => v._key === key) || null;
}

function findVerbByInfinitive(inf) {
  const needle = normalize(cleanText(inf));
  if (!needle) return null;
  return getAllVerbs().find(v => normalize(v.infinitive) === needle) || null;
}

function nextCustomNumericId() {
  const customIds = CUSTOM_DATA.map(v => Number(v.id)).filter(Number.isFinite);
  const maxCustom = customIds.length ? Math.max(...customIds) : 1000;
  return Math.max(1000, maxCustom) + 1;
}

function createCustomVerbRecord(infinitive, sourceTag) {
  const now = new Date().toISOString();
  return {
    id: nextCustomNumericId(),
    infinitive: cleanText(infinitive),
    meaning_en: "",
    gerund: "",
    past_participle: "",
    pattern_notes: [],
    simple: createBlankTenseSet(SIMPLE_TENSE_KEYS),
    compound: createBlankTenseSet(COMPOUND_TENSE_KEYS),
    imperative: ["", "", ""],
    extras: { related: [], syn: [], ant: [] },
    model_verb_ref: "",
    answer_key: {},
    key_confidence: null,
    key_needs_review: false,
    source_tag: sourceTag || "user",
    locked: false,
    created_at: now,
    updated_at: now,
    finalized_at: null
  };
}

function getPatternNotesForDisplay(verb) {
  const ownNotes = (verb?.pattern_notes || []).map(cleanText).filter(Boolean);
  if (ownNotes.length) return ownNotes;
  if (verb?._source === "custom" && verb.model_verb_ref) {
    const model = findVerbByKey(verb.model_verb_ref);
    const modelNotes = (model?.pattern_notes || []).map(cleanText).filter(Boolean);
    if (modelNotes.length) return modelNotes;
  }
  return [];
}

function autoBackfillMissingCustomPatternNotes() {
  let updatedCount = 0;
  CUSTOM_DATA.forEach(verb => {
    if (!verb || verb._source !== "custom" || verb.locked) return;
    const ownNotes = (verb.pattern_notes || []).map(cleanText).filter(Boolean);
    if (ownNotes.length) return;
    if (!verb.model_verb_ref) return;
    const model = findVerbByKey(verb.model_verb_ref);
    const modelNotes = (model?.pattern_notes || []).map(cleanText).filter(Boolean);
    if (!modelNotes.length) return;
    verb.pattern_notes = deepClone(modelNotes);
    verb.updated_at = new Date().toISOString();
    updatedCount += 1;
  });
  if (updatedCount) {
    persistCustomData();
    scheduleSave();
    console.info(`Backfilled pattern notes for ${updatedCount} custom verbs.`);
  }
}

function getDisplayVerbNumber(verb) {
  if (verb?.display_id) return String(verb.display_id);
  return String(Number(verb.id) || 0).padStart(4, "0");
}

function buildCanonicalCellMap(verb) {
  const out = {};
  out[gerundCellKey()] = cleanText(verb.gerund || "");
  out[participleCellKey()] = cleanText(verb.past_participle || "");
  getOrderedTenseKeys(verb.simple).forEach(k => {
    const num = extractTenseNumber(k);
    const t = verb.simple[k] || { singular: [], plural: [] };
    [0, 1, 2].forEach(i => {
      out[tenseCellKey(num, "sg", i)] = t.singular?.[i] || "";
      out[tenseCellKey(num, "pl", i)] = t.plural?.[i] || "";
    });
  });
  getOrderedTenseKeys(verb.compound).forEach(k => {
    const num = extractTenseNumber(k);
    const t = verb.compound[k] || { singular: [], plural: [] };
    [0, 1, 2].forEach(i => {
      out[tenseCellKey(num, "sg", i)] = t.singular?.[i] || "";
      out[tenseCellKey(num, "pl", i)] = t.plural?.[i] || "";
    });
  });
  const imp = verb.imperativeParsed || parseImperativeLines(verb.imperative || []);
  out[imperativeCellKey("yo")] = "--";
  out[imperativeCellKey("tu")] = imp.tu || "";
  out[imperativeCellKey("usted")] = imp.usted || "";
  out[imperativeCellKey("nosotros")] = imp.nosotros || "";
  out[imperativeCellKey("vosotros")] = imp.vosotros || "";
  out[imperativeCellKey("ustedes")] = imp.ustedes || "";
  return out;
}

function getExpectedMap(verb) {
  if (!verb) return null;
  if (verb._source === "core" || verb._source === "example") return buildCanonicalCellMap(verb);
  if (verb.answer_key && Object.keys(verb.answer_key).length) return verb.answer_key;
  return null;
}

function getVerbCellOrder(verb, options = {}) {
  const visibleOnly = !!options.visibleOnly;
  const enabled = visibleOnly ? getEnabledTenseKeySet() : null;
  const includeKey = (key) => !enabled || enabled.has(String(key));
  const keys = [];
  if (includeKey("gerund")) keys.push(gerundCellKey());
  if (includeKey("participle")) keys.push(participleCellKey());
  getOrderedTenseKeys(verb.simple).forEach(k => {
    const num = extractTenseNumber(k);
    if (!includeKey(num)) return;
    [0, 1, 2].forEach(i => {
      keys.push(tenseCellKey(num, "sg", i));
      keys.push(tenseCellKey(num, "pl", i));
    });
  });
  getOrderedTenseKeys(verb.compound).forEach(k => {
    const num = extractTenseNumber(k);
    if (!includeKey(num)) return;
    [0, 1, 2].forEach(i => {
      keys.push(tenseCellKey(num, "sg", i));
      keys.push(tenseCellKey(num, "pl", i));
    });
  });
  if (includeKey("imperative")) {
    keys.push(imperativeCellKey("yo"));
    keys.push(imperativeCellKey("tu"));
    keys.push(imperativeCellKey("usted"));
    keys.push(imperativeCellKey("nosotros"));
    keys.push(imperativeCellKey("vosotros"));
    keys.push(imperativeCellKey("ustedes"));
  }
  return keys;
}

function getVerbNavigationCellOrder(verb) {
  const enabled = getEnabledTenseKeySet();
  const keys = [];
  if (enabled.has("gerund")) keys.push(gerundCellKey());
  if (enabled.has("participle")) keys.push(participleCellKey());
  const pushTenseInNaturalReadingOrder = (tenseNum) => {
    if (!enabled.has(String(tenseNum))) return;
    // yo, tu, el, nosotros, vosotros, ellos
    [0, 1, 2].forEach(i => keys.push(tenseCellKey(tenseNum, "sg", i)));
    [0, 1, 2].forEach(i => keys.push(tenseCellKey(tenseNum, "pl", i)));
  };

  getOrderedTenseKeys(verb.simple).forEach(k => {
    pushTenseInNaturalReadingOrder(extractTenseNumber(k));
  });
  getOrderedTenseKeys(verb.compound).forEach(k => {
    pushTenseInNaturalReadingOrder(extractTenseNumber(k));
  });

  if (enabled.has("imperative")) {
    keys.push(imperativeCellKey("yo"));
    keys.push(imperativeCellKey("tu"));
    keys.push(imperativeCellKey("usted"));
    keys.push(imperativeCellKey("nosotros"));
    keys.push(imperativeCellKey("vosotros"));
    keys.push(imperativeCellKey("ustedes"));
  }
  return keys;
}

function ensureDraft(verbKey) {
  if (!APP_STATE.drafts[verbKey] || typeof APP_STATE.drafts[verbKey] !== "object") {
    APP_STATE.drafts[verbKey] = { inputs: {}, updated_at: new Date().toISOString() };
  }
  if (!APP_STATE.drafts[verbKey].inputs || typeof APP_STATE.drafts[verbKey].inputs !== "object") {
    APP_STATE.drafts[verbKey].inputs = {};
  }
  return APP_STATE.drafts[verbKey];
}

function getDisplayCellValue(verb, cellKey, canonicalValue) {
  const inputs = APP_STATE.drafts?.[verb._key]?.inputs;
  if (inputs && Object.prototype.hasOwnProperty.call(inputs, cellKey)) {
    return inputs[cellKey];
  }
  return canonicalValue ?? "";
}

function setDraftCellValue(verbKey, cellKey, value) {
  const draft = ensureDraft(verbKey);
  draft.inputs[cellKey] = value;
  draft.updated_at = new Date().toISOString();
  delete APP_STATE.check_results[verbKey];
  scheduleSave();
}

function setDraftValues(verbKey, valuesObj) {
  const draft = ensureDraft(verbKey);
  Object.entries(valuesObj || {}).forEach(([k, v]) => {
    draft.inputs[k] = v;
  });
  draft.updated_at = new Date().toISOString();
  delete APP_STATE.check_results[verbKey];
  scheduleSave();
}

function getCellStatusClass(verbKey, cellKey) {
  const status = APP_STATE.check_results?.[verbKey]?.status_by_cell?.[cellKey];
  if (status === "correct") return "checkCorrect";
  if (status === "accent_warning") return "checkWarn";
  if (status === "incorrect") return "checkBad";
  return "";
}

function getDraftEditClass(verb, cellKey, displayValue, canonicalValue) {
  const inputs = APP_STATE.drafts?.[verb._key]?.inputs;
  if (!inputs || !Object.prototype.hasOwnProperty.call(inputs, cellKey)) return "";
  const expected = getExpectedMap(verb);
  if (!expected || !Object.keys(expected).length) return "draftEdited";
  const exp = expected[cellKey] ?? canonicalValue ?? "";
  const status = compareUserToExpected(displayValue, exp);
  if (status === "correct") return "";
  if (status === "accent_warning") return "checkWarn";
  return "draftEdited";
}

function compareUserToExpected(userValue, expectedValue) {
  const u = normalizeForMatch(userValue);
  const e = normalizeForMatch(expectedValue);
  if (!u) return "empty";
  if (!e) return "incorrect";
  if (normalize(u) === normalize(e)) return u === e ? "correct" : "accent_warning";
  return "incorrect";
}

function escapeHtml(str) {
  return (str || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function formsDifferFromRegular(actualValue, regularValue) {
  const actual = cleanText(actualValue || "");
  const regular = cleanText(regularValue || "");
  if (!actual || !regular) return false;
  return normalizeForMatch(actual) !== normalizeForMatch(regular);
}

function getRegularPatternModel(verb) {
  const parts = splitInfinitive(verb?.infinitive || "");
  const ending = parts.ending;
  if (!ending) return null;
  const spec = REGULAR_PATTERN_MODEL_INFINITIVES[ending];
  if (!spec) return null;
  const preferred = parts.reflexive ? spec.reflexive : spec.plain;
  const fallback = spec.plain;
  return CORE_DATA.find(v => normalize(v.infinitive) === preferred)
    || CORE_DATA.find(v => normalize(v.infinitive) === fallback)
    || null;
}

function buildRegularExpectedCellMap(verb) {
  const model = getRegularPatternModel(verb);
  if (!verb || !model) return null;
  const modelMap = buildCanonicalCellMap(model);
  const out = {};
  getVerbCellOrder(verb).forEach(cellKey => {
    if (cellKey === imperativeCellKey("yo")) {
      out[cellKey] = "--";
      return;
    }
    const source = modelMap[cellKey] || "";
    out[cellKey] = source
      ? transformModelFormToTarget(source, model, verb, { useRegularParticiple: true }).value
      : "";
  });
  return out;
}

function buildRegularComparisonMap(verb) {
  const regularMap = buildRegularExpectedCellMap(verb);
  if (!regularMap) return { byCell: {}, changed: 0, comparable: 0, model: null };
  const actualMap = getExpectedMap(verb) || buildCanonicalCellMap(verb);
  const model = getRegularPatternModel(verb);
  const byCell = {};
  let changed = 0;
  let comparable = 0;

  getVerbCellOrder(verb).forEach(cellKey => {
    const actual = cleanText(actualMap[cellKey] || "");
    const regular = cleanText(regularMap[cellKey] || "");
    if (!actual || !regular) return;
    const irregular = formsDifferFromRegular(actual, regular);
    byCell[cellKey] = { actual, regular, irregular };
    comparable += 1;
    if (irregular) changed += 1;
  });

  return { byCell, changed, comparable, model };
}

function getRegularCellComparison(comparison, cellKey, displayValue) {
  const cell = comparison?.byCell?.[cellKey];
  if (!cell || !cell.regular) return null;
  if (!formsDifferFromRegular(displayValue, cell.regular)) return null;
  return cell;
}

function getChangedRangeForSegment(actual, regular, offset) {
  const actualText = actual || "";
  const regularText = regular || "";
  if (!formsDifferFromRegular(actualText, regularText)) return null;

  const minLen = Math.min(actualText.length, regularText.length);
  let start = 0;
  while (start < minLen && actualText[start] === regularText[start]) start += 1;

  let actualEnd = actualText.length;
  let regularEnd = regularText.length;
  while (
    actualEnd > start &&
    regularEnd > start &&
    actualText[actualEnd - 1] === regularText[regularEnd - 1]
  ) {
    actualEnd -= 1;
    regularEnd -= 1;
  }

  if (start >= actualEnd) {
    const from = Math.max(0, Math.min(actualText.length - 1, start - 1));
    const to = Math.min(actualText.length, Math.max(from + 1, start + 1));
    return { start: offset + from, end: offset + to };
  }

  return { start: offset + start, end: offset + actualEnd };
}

function splitComparisonSegments(text) {
  const value = text || "";
  const segments = [];
  const separatorRx = /(\s+\/\s+|;\s*|,\s*)/g;
  let cursor = 0;
  let match = separatorRx.exec(value);
  while (match) {
    if (match.index > cursor) {
      segments.push({ text: value.slice(cursor, match.index), start: cursor });
    }
    cursor = match.index + match[0].length;
    match = separatorRx.exec(value);
  }
  if (cursor < value.length) {
    segments.push({ text: value.slice(cursor), start: cursor });
  }
  return segments;
}

function getIrregularDiffRanges(actualValue, regularValue) {
  const actual = cleanText(actualValue || "");
  const regular = cleanText(regularValue || "");
  if (!formsDifferFromRegular(actual, regular)) return [];

  const actualSegments = splitComparisonSegments(actual);
  const regularSegments = splitComparisonSegments(regular);
  if (actualSegments.length && actualSegments.length === regularSegments.length) {
    return actualSegments
      .map((segment, idx) => getChangedRangeForSegment(segment.text, regularSegments[idx].text, segment.start))
      .filter(Boolean);
  }

  const singleRange = getChangedRangeForSegment(actual, regular, 0);
  return singleRange ? [singleRange] : [];
}

function mergeRanges(ranges) {
  const ordered = (ranges || [])
    .filter(range => range && range.end > range.start)
    .sort((a, b) => a.start - b.start);
  const merged = [];
  ordered.forEach(range => {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
      return;
    }
    merged.push({ start: range.start, end: range.end });
  });
  return merged;
}

function renderIrregularCellText(value, regularValue) {
  const text = value || "";
  const ranges = mergeRanges(getIrregularDiffRanges(text, regularValue));
  if (!ranges.length) return escapeHtml(text);

  const title = `Regular pattern: ${cleanText(regularValue || "")}`;
  let cursor = 0;
  let html = "";
  ranges.forEach(range => {
    if (range.start > cursor) html += escapeHtml(text.slice(cursor, range.start));
    html += `<span class="irregularPart" title="${escapeHtml(title)}">${escapeHtml(text.slice(range.start, range.end))}</span>`;
    cursor = range.end;
  });
  if (cursor < text.length) html += escapeHtml(text.slice(cursor));
  return html;
}

function renderCellText(value, regularValue = "") {
  const v = value || "";
  if (v && regularValue && formsDifferFromRegular(v, regularValue)) {
    return renderIrregularCellText(v, regularValue);
  }
  return v ? escapeHtml(v) : "&nbsp;";
}

function regularComparisonAttrs(comparison, cellKey, displayValue) {
  const cell = getRegularCellComparison(comparison, cellKey, displayValue);
  if (!cell) return "";
  return ` data-regular-expected="${escapeHtml(cell.regular)}" data-irregular="true"`;
}

function splitMeaningAndCaution(rawMeaning) {
  const text = cleanText(rawMeaning || "");
  if (!text) return { meaning: "", caution: "" };
  const match = text.match(/^(.*?)(?:\s+|^)Caution:\s*(.+)$/i);
  if (!match) return { meaning: text, caution: "" };
  return {
    meaning: cleanText(match[1] || ""),
    caution: cleanText(match[2] || "")
  };
}

function formatPatternLabel(noteText) {
  const note = cleanText(noteText || "");
  if (!note) return "";
  const endingMatch = note.match(/-(ar|er|ir)/i);
  const ending = endingMatch ? `-${endingMatch[1].toLowerCase()}` : "";
  const hasRegular = /\bregular\b/i.test(note);
  const hasIrregular = /\birregular\b/i.test(note);
  const hasSpelling = /spelling change/i.test(note);
  const hasStem = /stem change/i.test(note);
  const hasParticiple = /participle|part\.\s*pas/i.test(note);

  if (hasIrregular && ending && hasParticiple) return `${ending} (irregular participle)`;
  if (hasIrregular && ending) return `${ending} irregular`;
  if (hasIrregular) return "irregular";
  if (hasRegular && ending && !hasSpelling && !hasStem) return ending;
  if (hasRegular && ending && hasStem && hasSpelling) return `${ending} (stem + spelling change)`;
  if (hasRegular && ending && hasStem) return `${ending} (stem change)`;
  if (hasRegular && ending && hasSpelling) {
    const tail = cleanText((note.split(":").slice(1).join(":") || "").trim());
    if (!tail) return `${ending} (spelling change)`;
    const conciseTail = tail
      .replace(/\bbecomes\b/gi, "→")
      .replace(/\s+/g, " ")
      .trim();
    return `${ending} (${conciseTail})`;
  }
  if (hasRegular && ending) return ending;
  return note;
}

function getPatternNoteSearchText(verb) {
  return normalize(getPatternNotesForDisplay(verb).join(" "));
}

function getPatternLabelForVerb(verb) {
  return formatPatternLabel(getPatternNotesForDisplay(verb).join("; "));
}

function inferPatternCategory(verb) {
  const noteText = getPatternNoteSearchText(verb);
  if (noteText.includes("irregular")) return "irregular";
  if (noteText.includes("regular") && noteText.includes("-ar")) return "regular-ar";
  if (noteText.includes("regular") && noteText.includes("-er")) return "regular-er";
  if (noteText.includes("regular") && noteText.includes("-ir")) return "regular-ir";
  return "other";
}

function getSearchAndTagFilteredVerbs() {
  const q = normalize(APP_STATE.ui.search_text || "");
  const tagFilter = document.getElementById("filterTag")?.value || APP_STATE.ui.tag_filter || "all";
  return getAllVerbs().filter(v => {
    if (!normalize(`${v.infinitive} ${v.meaning_en}`).includes(q)) return false;
    const tags = getVerbTags(v);
    if (tagFilter !== "all" && !tags.includes(tagFilter)) return false;
    return true;
  });
}

function selectVerbByKey(key) {
  const verb = findVerbByKey(key);
  if (!verb) return;
  CURRENT_VERB_KEY = verb._key;
  APP_STATE.ui.selected_verb_key = CURRENT_VERB_KEY;
  scheduleSave();
  const q = document.getElementById("q");
  renderList((q && q.value) || APP_STATE.ui.search_text || "");
}

function goToNextVerbInCurrentGroup() {
  const currentVerb = findVerbByKey(CURRENT_VERB_KEY);
  if (!currentVerb) return;
  const currentGroup = inferPatternCategory(currentVerb);
  const candidates = getSearchAndTagFilteredVerbs().filter(v => inferPatternCategory(v) === currentGroup);
  if (!candidates.length) return;
  const idx = candidates.findIndex(v => v._key === currentVerb._key);
  const nextVerb = candidates[(idx >= 0 ? idx + 1 : 0) % candidates.length];
  if (!nextVerb) return;
  COACH_SHOW_HELP = false;
  selectVerbByKey(nextVerb._key);
}

function goToNextVerbGroup() {
  const currentVerb = findVerbByKey(CURRENT_VERB_KEY);
  if (!currentVerb) return;
  const currentGroup = inferPatternCategory(currentVerb);
  const currentIdx = Math.max(0, GROUP_CYCLE_ORDER.indexOf(currentGroup));
  const pool = getSearchAndTagFilteredVerbs();
  if (!pool.length) return;

  let targetGroup = null;
  for (let step = 1; step <= GROUP_CYCLE_ORDER.length; step += 1) {
    const group = GROUP_CYCLE_ORDER[(currentIdx + step) % GROUP_CYCLE_ORDER.length];
    if (pool.some(v => inferPatternCategory(v) === group)) {
      targetGroup = group;
      break;
    }
  }
  if (!targetGroup) return;

  const patternFilter = document.getElementById("filterPattern");
  if (patternFilter) patternFilter.value = targetGroup;
  APP_STATE.ui.pattern_filter = targetGroup;
  refreshFilterDropdowns();
  scheduleSave();

  const q = document.getElementById("q");
  COACH_SHOW_HELP = false;
  renderList((q && q.value) || APP_STATE.ui.search_text || "");
}

function isExplicitVerb(verb) {
  const text = normalize(`${verb.infinitive || ""} ${verb.meaning_en || ""}`);
  const markers = [
    "follar", "joder", "cagarla", "fuck", "sex", "explicit", "rude"
  ];
  return markers.some(m => text.includes(m));
}

function isEssential55Verb(verb) {
  return ESSENTIAL_55_VERB_KEYS.has(normalize(verb?.infinitive || ""));
}

function getVerbTags(verb) {
  const tags = [];
  if (verb._source === "core" && verb.source_tag !== "supplemental_essential55") tags.push("core501");
  if (verb._source === "custom") tags.push("custom");
  if (verb._source === "example" || verb.source_tag === "ending_example") tags.push("example");
  if (isEssential55Verb(verb)) tags.push("essential55");
  if (verb.source_tag === "slang_seed") tags.push("slang");
  if (isExplicitVerb(verb)) tags.push("explicit");
  return tags;
}

function renderTagPills(tags) {
  const seen = new Set();
  const ordered = (tags || []).filter(t => {
    if (!t || seen.has(t)) return false;
    seen.add(t);
    return true;
  });
  return ordered.map(tag => {
    const labelMap = {
      core501: "501",
      custom: "Custom",
      essential55: "55 Essential",
      example: "Example",
      slang: "Slang",
      explicit: "Explicit"
    };
    const clsMap = {
      core501: "tagCore",
      custom: "tagCustom",
      essential55: "tagEssential55",
      example: "tagExample",
      slang: "tagSlang",
      explicit: "tagExplicit"
    };
    return `<div class="pill tagPill ${clsMap[tag] || ""}">${labelMap[tag] || escapeHtml(tag)}</div>`;
  }).join("");
}

function renderTenseSelectionControls() {
  const host = document.getElementById("tenseSelectionOptions");
  if (!host) return;
  const enabled = getEnabledTenseKeySet();
  host.innerHTML = TENSE_SELECTION_ALL_KEYS.map(key => `
    <label class="tenseOption">
      <input
        type="checkbox"
        data-tense-select-key="${escapeHtml(key)}"
        ${enabled.has(key) ? "checked" : ""}
      />
      <span>${escapeHtml(TENSE_SELECTION_LABELS[key] || key)}</span>
    </label>
  `).join("");

  const count = document.getElementById("tenseSelectionCount");
  if (count) count.textContent = `${enabled.size}/${TENSE_SELECTION_ALL_KEYS.length}`;

  host.querySelectorAll("input[data-tense-select-key]").forEach(input => {
    input.addEventListener("change", () => {
      const nextKeys = Array.from(host.querySelectorAll("input[data-tense-select-key]"))
        .filter(cb => cb.checked)
        .map(cb => cb.dataset.tenseSelectKey || "");
      if (!nextKeys.length) {
        input.checked = true;
        return;
      }
      APP_STATE.ui.enabled_tense_keys = sanitizeEnabledTenseKeys(nextKeys);
      scheduleSave();
      renderTenseSelectionControls();
      if (CURRENT_VERB_KEY) renderDetail(CURRENT_VERB_KEY);
      queueSidebarSync();
    });
  });
}

function setTenseSelection(keys) {
  APP_STATE.ui.enabled_tense_keys = sanitizeEnabledTenseKeys(keys);
  scheduleSave();
  renderTenseSelectionControls();
  if (CURRENT_VERB_KEY) renderDetail(CURRENT_VERB_KEY);
  queueSidebarSync();
}

function renderList(filterText) {
  const list = document.getElementById("list");
  list.innerHTML = "";
  APP_STATE.ui.search_text = filterText || "";
  const patternFilter = document.getElementById("filterPattern")?.value || "all";
  const tagFilter = document.getElementById("filterTag")?.value || "all";
  APP_STATE.ui.pattern_filter = patternFilter;
  APP_STATE.ui.tag_filter = tagFilter;
  scheduleSave();

  const q = normalize(filterText || "");
  const verbs = getAllVerbs();
  const items = verbs.filter(v => {
    if (!normalize(`${v.infinitive} ${v.meaning_en}`).includes(q)) return false;
    const patternCat = inferPatternCategory(v);
    if (patternFilter !== "all" && patternCat !== patternFilter) return false;
    const tags = getVerbTags(v);
    if (tagFilter !== "all" && !tags.includes(tagFilter)) return false;
    return true;
  });
  let selectedVisible = false;

  items.forEach(v => {
    const btn = document.createElement("button");
    btn.className = "verbBtn";
    btn.type = "button";
    btn.dataset.key = v._key;
    btn.setAttribute("aria-selected", v._key === CURRENT_VERB_KEY ? "true" : "false");
    if (v._key === CURRENT_VERB_KEY) selectedVisible = true;
    const meaningInfo = splitMeaningAndCaution(v.meaning_en || "");
    const tags = getVerbTags(v);
    const patternLabel = getPatternLabelForVerb(v);
    const patternPill = patternLabel ? `<div class="pill typePill">${escapeHtml(patternLabel)}</div>` : "";
    btn.innerHTML = `
      <div class="verbTop">
        <div class="verbTitle"><span class="pill">#${getDisplayVerbNumber(v)}</span> ${escapeHtml(v.infinitive)}</div>
      </div>
      <div class="verbMeta">${escapeHtml(meaningInfo.meaning || "")}</div>
      <div class="tagRow">
        ${patternPill}
        ${renderTagPills(tags)}
      </div>
    `;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".verbBtn").forEach(b => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");
      CURRENT_VERB_KEY = v._key;
      APP_STATE.ui.selected_verb_key = CURRENT_VERB_KEY;
      scheduleSave();
      renderDetail(v._key);
      hidePopover();
    });
    list.appendChild(btn);
  });

  const hasExact = !!findVerbByInfinitive(filterText || "");
  if (q && !hasExact) {
    const addBtn = document.createElement("button");
    addBtn.className = "verbBtn";
    addBtn.type = "button";
    addBtn.innerHTML = `
      <div class="verbTop"><div class="verbTitle"><span class="pill">#----</span> Add custom verb: ${escapeHtml(cleanText(filterText || ""))}</div></div>
      <div class="verbMeta">Creates a blank in-place editable template.</div>
      <div class="tagRow"><div class="pill typePill">Custom template</div></div>
    `;
    addBtn.addEventListener("click", () => createCustomVerbFromSearch(filterText || ""));
    list.appendChild(addBtn);
  }

  const firstVisibleVerbBtn = list.querySelector(".verbBtn[data-key]");
  if (firstVisibleVerbBtn && !selectedVisible) {
    firstVisibleVerbBtn.click();
  } else if (selectedVisible && CURRENT_VERB_KEY) {
    renderDetail(CURRENT_VERB_KEY);
  }
}

function createCustomVerbFromSearch(rawInput) {
  const infinitive = cleanText(rawInput);
  if (!infinitive) return;
  const existing = findVerbByInfinitive(infinitive);
  if (existing) {
    CURRENT_VERB_KEY = existing._key;
    APP_STATE.ui.selected_verb_key = CURRENT_VERB_KEY;
    scheduleSave();
    renderList(document.getElementById("q").value || "");
    return;
  }
  const hydrated = hydrateCustomVerb(createCustomVerbRecord(infinitive, "user"));
  if (!hydrated) return;
  CUSTOM_DATA.push(hydrated);
  persistCustomData();
  CURRENT_VERB_KEY = hydrated._key;
  APP_STATE.ui.selected_verb_key = CURRENT_VERB_KEY;
  scheduleSave();
  renderList(document.getElementById("q").value || "");
  renderDetail(CURRENT_VERB_KEY);
}

function renderTenseBlocks(obj, verb, regularComparison) {
  const enabled = getEnabledTenseKeySet();
  const keys = getOrderedTenseKeys(obj || {});
  const canonicalMap = buildCanonicalCellMap(verb);
  return keys.map((k, idx) => {
    const table = obj[k];
    const num = extractTenseNumber(k);
    const tenseEnabled = enabled.has(String(num));
    const inactiveClass = tenseEnabled ? "" : " inactiveTenseBlock";
    const inactiveFormClass = tenseEnabled ? "" : " inactiveTenseForm";
    const inactiveAttrs = tenseEnabled ? "" : ` tabindex="-1" aria-disabled="true"`;
    const label = k.replace(/^\d+\s*/, "");
    const persons = ["1", "2", "3"];
    const rowHtml = persons.map((p, i) => {
      const sgCellKey = tenseCellKey(num, "sg", i);
      const plCellKey = tenseCellKey(num, "pl", i);
      const sgDisplay = getDisplayCellValue(verb, sgCellKey, canonicalMap[sgCellKey] || "");
      const plDisplay = getDisplayCellValue(verb, plCellKey, canonicalMap[plCellKey] || "");
      const sgClass = getCellStatusClass(verb._key, sgCellKey);
      const plClass = getCellStatusClass(verb._key, plCellKey);
      const sgDraftClass = getDraftEditClass(verb, sgCellKey, sgDisplay, canonicalMap[sgCellKey] || "");
      const plDraftClass = getDraftEditClass(verb, plCellKey, plDisplay, canonicalMap[plCellKey] || "");
      const sgRegularAttrs = regularComparisonAttrs(regularComparison, sgCellKey, sgDisplay);
      const plRegularAttrs = regularComparisonAttrs(regularComparison, plCellKey, plDisplay);
      const sgIrregularClass = sgRegularAttrs ? " formBtn--irregular" : "";
      const plIrregularClass = plRegularAttrs ? " formBtn--irregular" : "";
      const sgRegular = getRegularCellComparison(regularComparison, sgCellKey, sgDisplay)?.regular || "";
      const plRegular = getRegularCellComparison(regularComparison, plCellKey, plDisplay)?.regular || "";
      return `
        <tr>
          <td><span class="k">${PRONOUNS[`${p}-sg`]}</span></td>
          <td><button class="formBtn${sgIrregularClass} ${sgClass} ${sgDraftClass}${inactiveFormClass}" data-verb="${escapeHtml(verb.infinitive)}" data-verb-key="${verb._key}" data-tense="${escapeHtml(k)}" data-person="${p}" data-number="sg" data-cell-key="${sgCellKey}"${sgRegularAttrs}${inactiveAttrs}>${renderCellText(sgDisplay, sgRegular)}</button></td>
          <td><span class="k">${PRONOUNS[`${p}-pl`]}</span></td>
          <td><button class="formBtn${plIrregularClass} ${plClass} ${plDraftClass}${inactiveFormClass}" data-verb="${escapeHtml(verb.infinitive)}" data-verb-key="${verb._key}" data-tense="${escapeHtml(k)}" data-person="${p}" data-number="pl" data-cell-key="${plCellKey}"${plRegularAttrs}${inactiveAttrs}>${renderCellText(plDisplay, plRegular)}</button></td>
        </tr>
      `;
    }).join("");
    return `
      <details class="tense tnum-${num}${inactiveClass}" data-tnum="${num}" open>
        <summary>
          <div class="tenseHead">
            <button
              type="button"
              class="tenseTitleBtn"
              data-guide-key="${num}"
              data-tense-raw="${escapeHtml(k)}"
              data-verb-key="${verb._key}"
            ><div class="tenseTitle">${num} · ${escapeHtml(label)}</div></button>
            <button
              type="button"
              class="tenseCollapseBtn"
              aria-label="Collapse section"
              aria-expanded="true"
            >&minus;</button>
          </div>
        </summary>
        <table>
          <colgroup><col class="p1"><col class="f1"><col class="p2"><col class="f2"></colgroup>
          ${idx === 0 ? `<thead><tr><th class="thgroup" colspan="2">SINGULAR</th><th class="thgroup" colspan="2">PLURAL</th></tr></thead>` : ``}
          <tbody>${rowHtml}</tbody>
        </table>
      </details>
    `;
  }).join("");
}

function renderImperative(verb, regularComparison) {
  const imperativeEnabled = isTenseSelectionEnabled("imperative");
  const inactiveFormClass = imperativeEnabled ? "" : " inactiveTenseForm";
  const inactiveAttrs = imperativeEnabled ? "" : ` tabindex="-1" aria-disabled="true"`;
  const imp = verb.imperativeParsed || {};
  const canonical = {
    yo: "--",
    tu: imp.tu || "",
    usted: imp.usted || "",
    nosotros: imp.nosotros || "",
    vosotros: imp.vosotros || "",
    ustedes: imp.ustedes || ""
  };

  function renderEditable(slot) {
    const meta = IMPERATIVE_META[slot];
    const cellKey = imperativeCellKey(slot);
    const display = getDisplayCellValue(verb, cellKey, canonical[slot] || "");
    const cls = getCellStatusClass(verb._key, cellKey);
    const draftCls = getDraftEditClass(verb, cellKey, display, canonical[slot] || "");
    const regularAttrs = regularComparisonAttrs(regularComparison, cellKey, display);
    const irregularClass = regularAttrs ? " formBtn--irregular" : "";
    const regular = getRegularCellComparison(regularComparison, cellKey, display)?.regular || "";
    return `<button class="formBtn${irregularClass} imperativeForm imperativeFormBtn ${cls} ${draftCls}${inactiveFormClass}" data-verb="${escapeHtml(verb.infinitive)}" data-verb-key="${verb._key}" data-tense="Imperative" data-person="${meta.person}" data-number="${meta.number}" data-cell-key="${cellKey}"${regularAttrs}${inactiveAttrs}>${renderCellText(display, regular)}</button>`;
  }

  return `
    <div class="imperativeBoard">
      <div class="imperativeHalf imperativeHalf--left">
        <div class="imperativeLabel">yo</div>
        <div class="imperativeForm">--</div>
        <div class="imperativeLabel">tú</div>
        <div class="imperativeForm">${renderEditable("tu")}</div>
        <div class="imperativeLabel">usted</div>
        <div class="imperativeForm">${renderEditable("usted")}</div>
      </div>
      <div class="imperativeHalf imperativeHalf--right">
        <div class="imperativeLabel">nosotros</div>
        <div class="imperativeForm">${renderEditable("nosotros")}</div>
        <div class="imperativeLabel">vosotros</div>
        <div class="imperativeForm">${renderEditable("vosotros")}</div>
        <div class="imperativeLabel">ustedes</div>
        <div class="imperativeForm">${renderEditable("ustedes")}</div>
      </div>
    </div>
  `;
}

function renderRelatedLines(lines) {
  const items = (lines || []).filter(Boolean);
  if (!items.length) return `<div class="mutedBlock">—</div>`;

  const EN_STOP_RE = /\b(to|the|and|or|for|with|from|my|your|his|her|our|their|all|any|one|two|three|what|when|where|who|how|i|we|you|he|she|they|is|are|was|were|have|has|had|will|would|should|can|could|do|does|did|not|long|work|cloud|photos?|price|prices|up|down)\b/i;
  const ES_HINT_RE = /[áéíóúñü¿¡]|\b(el|la|los|las|un|una|unos|unas|de|del|al|que|por|para|con|sin|se|yo|tú|usted|nosotros|vosotros|ellos|ellas|mi|mis|su|sus|qué|cómo|dónde)\b/i;

  const looksSpanishish = (text) => ES_HINT_RE.test(cleanText(text));
  const looksMostlyEnglish = (text) => EN_STOP_RE.test(cleanText(text));

  const shouldHighlightLeft = (left) => {
    const l = cleanText(left);
    if (!l) return false;
    if (looksMostlyEnglish(l) && !looksSpanishish(l)) return false;
    return true;
  };

  const splitDashSegments = (chunk) => {
    const parts = cleanText(chunk).split(/\s+-\s+/).map(cleanText).filter(Boolean);
    if (parts.length < 2) return [{ raw: cleanText(chunk) }];
    const out = [];
    if (parts.length % 2 === 0) {
      for (let i = 0; i < parts.length; i += 2) out.push({ es: parts[i], en: parts[i + 1] });
      return out;
    }
    out.push({ es: parts[0], en: parts[1] });
    out.push({ raw: parts.slice(2).join(" - ") });
    return out;
  };

  const splitEmbeddedTailPair = (pair) => {
    const en = cleanText(pair.en || "");
    const m = en.match(/^(.*?\bto\b.+?)\s+((?:el|la|los|las|un|una|unos|unas)\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+){0,2})\s+([A-Za-z][A-Za-z'-]+(?:\s*\(\d+\))?)$/i);
    if (!m) return [pair];
    const firstEn = cleanText(m[1]);
    const es2 = cleanText(m[2]);
    const en2 = cleanText(m[3]);
    const out = [{ es: cleanText(pair.es), en: firstEn }];
    if (es2 && en2) out.push({ es: es2, en: en2 });
    return out;
  };

  const parseChunk = (chunk) => {
    const t = cleanText(chunk);
    if (!t) return [];

    if (/\s+-\s+/.test(t)) {
      const split = splitDashSegments(t);
      const out = [];
      split.forEach(part => {
        if (part.raw) {
          out.push(part);
          return;
        }
        splitEmbeddedTailPair(part).forEach(p => out.push(p));
      });
      return out;
    }

    return [{ raw: t }];
  };

  return `
    <div class="notesList">
      ${items.map(line => {
        const chunks = cleanText(line).split(/\s*;\s*/).map(cleanText).filter(Boolean);
        const parsed = chunks.flatMap(parseChunk);
        const rendered = parsed.map(part => {
          if (part.raw) return escapeHtml(part.raw);
          const es = cleanText(part.es || "");
          const en = cleanText(part.en || "");
          if (!es || !en) return escapeHtml([es, en].filter(Boolean).join(" - "));
          if (!shouldHighlightLeft(es)) return escapeHtml(`${es} - ${en}`);
          return `<span class="notesEsRelated">${escapeHtml(es)}</span> - ${escapeHtml(en)}`;
        }).join("; ");
        return `<div class="notesRow">${rendered}</div>`;
      }).join("")}
    </div>
  `;
}

function renderSynAntLines(syn, ant) {
  const parseSynAntItem = (item) => {
    const cleaned = cleanText(item);
    const explicitPair = cleaned.match(/^(.+?)\s+-\s+(.+)$/);
    if (explicitPair) return { es: cleanText(explicitPair[1]), en: cleanText(explicitPair[2]) };
    const toMatch = cleaned.match(/^(.*?)\s+\bto\b\s+(.+)$/i);
    if (toMatch) return { es: cleanText(toMatch[1]), en: `to ${cleanText(toMatch[2])}` };
    const fallback = cleaned.match(/^(\S+)\s+(.+)$/);
    if (fallback) return { es: cleanText(fallback[1]), en: cleanText(fallback[2]) };
    return { es: cleaned, en: "" };
  };

  const synItems = (syn || []).filter(Boolean).map(parseSynAntItem);
  const antItems = (ant || []).filter(Boolean).map(parseSynAntItem);
  if (!synItems.length && !antItems.length) return `<div class="mutedBlock">—</div>`;

  const renderItem = (item) => !item.en
    ? `<span class="notesEsSyn">${escapeHtml(item.es)}</span>`
    : `<span class="notesEsSyn">${escapeHtml(item.es)}</span> - ${escapeHtml(item.en)}`;

  return `
    <div class="notesList">
      ${synItems.length ? `<div class="notesRow"><span class="notesTagSyn">Synonyms:</span> ${synItems.map(renderItem).join("; ")}.</div>` : ""}
      ${antItems.length ? `<div class="notesRow"><span class="notesTagAnt">Antonyms:</span> ${antItems.map(renderItem).join("; ")}.</div>` : ""}
    </div>
  `;
}

function renderDetail(verbKey) {
  const verb = findVerbByKey(verbKey);
  if (!verb) return;
  const patternNotesForDisplay = getPatternNotesForDisplay(verb);
  const meaningInfo = splitMeaningAndCaution(verb.meaning_en || "");
  const canonical = buildCanonicalCellMap(verb);
  const regularComparison = buildRegularComparisonMap(verb);
  const gerundKey = gerundCellKey();
  const participleKey = participleCellKey();
  const gerundDisplay = getDisplayCellValue(verb, gerundKey, canonical[gerundKey] || "");
  const participleDisplay = getDisplayCellValue(verb, participleKey, canonical[participleKey] || "");
  const gerundStatusClass = getCellStatusClass(verb._key, gerundKey);
  const participleStatusClass = getCellStatusClass(verb._key, participleKey);
  const gerundDraftClass = getDraftEditClass(verb, gerundKey, gerundDisplay, canonical[gerundKey] || "");
  const participleDraftClass = getDraftEditClass(verb, participleKey, participleDisplay, canonical[participleKey] || "");
  const showGerund = isTenseSelectionEnabled("gerund");
  const showParticiple = isTenseSelectionEnabled("participle");
  const simpleBlocks = renderTenseBlocks(verb.simple, verb, regularComparison);
  const compoundBlocks = renderTenseBlocks(verb.compound, verb, regularComparison);
  const showImperative = isTenseSelectionEnabled("imperative");
  const gerundInactiveClass = showGerund ? "" : " inactiveTenseForm";
  const participleInactiveClass = showParticiple ? "" : " inactiveTenseForm";
  const gerundInactiveAttrs = showGerund ? "" : ` tabindex="-1" aria-disabled="true"`;
  const participleInactiveAttrs = showParticiple ? "" : ` tabindex="-1" aria-disabled="true"`;
  const gerundRegularAttrs = regularComparisonAttrs(regularComparison, gerundKey, gerundDisplay);
  const participleRegularAttrs = regularComparisonAttrs(regularComparison, participleKey, participleDisplay);
  const gerundIrregularClass = gerundRegularAttrs ? " formBtn--irregular" : "";
  const participleIrregularClass = participleRegularAttrs ? " formBtn--irregular" : "";
  const gerundRegular = getRegularCellComparison(regularComparison, gerundKey, gerundDisplay)?.regular || "";
  const participleRegular = getRegularCellComparison(regularComparison, participleKey, participleDisplay)?.regular || "";
  const patternChipLabel = regularComparison.comparable
    ? (regularComparison.changed === 0
      ? `<span class="patternRegular">regular</span>`
      : `<span class="patternDelta">${regularComparison.changed} changed</span>`)
    : `<span class="patternMuted">not compared</span>`;
  const chipHtml = `
    <div class="chip patternChip"><strong>Pattern</strong> ${patternChipLabel}</div>
    <div class="chip"><strong class="chipLabel--gerund">Gerund</strong> <button class="formBtn${gerundIrregularClass} chipFormBtn chipGerundBtn ${gerundStatusClass} ${gerundDraftClass}${gerundInactiveClass}" data-verb="${escapeHtml(verb.infinitive)}" data-verb-key="${verb._key}" data-tense="Gerund" data-person="" data-number="" data-cell-key="${gerundKey}"${gerundRegularAttrs}${gerundInactiveAttrs}>${renderCellText(gerundDisplay, gerundRegular)}</button></div>
    <div class="chip"><strong class="chipLabel--participle">Part.</strong> <button class="formBtn${participleIrregularClass} chipFormBtn chipPartBtn ${participleStatusClass} ${participleDraftClass}${participleInactiveClass}" data-verb="${escapeHtml(verb.infinitive)}" data-verb-key="${verb._key}" data-tense="Participle" data-person="" data-number="" data-cell-key="${participleKey}"${participleRegularAttrs}${participleInactiveAttrs}>${renderCellText(participleDisplay, participleRegular)}</button></div>
  `;

  CURRENT_VERB_KEY = verb._key;
  APP_STATE.ui.selected_verb_key = CURRENT_VERB_KEY;
  scheduleSave();

  const detail = document.getElementById("detail");
  detail.innerHTML = `
    <div class="detailHead">
      <div class="left">
        <div class="big verbIdentityRow">
          <span>${escapeHtml(verb.infinitive)}</span>
          <span class="pill">#${getDisplayVerbNumber(verb)}</span>
          <button type="button" class="practiceLaunchBtn" data-detail-action="practice" aria-label="Start conjugation practice">&#127918;</button>
          <button type="button" class="practiceLaunchBtn" data-detail-action="recall" aria-label="Start infinitive recall">&#127919;</button>
          <button type="button" class="practiceLaunchBtn" data-detail-action="flashcards" aria-label="Start adaptive flashcards">&#128218;</button>
          <a class="practiceLaunchBtn" href="https://flash-match.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Open Flash Match" title="Flash Match">&#127183;</a>
          <a class="practiceLaunchBtn" href="https://spanish-number-gym.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Open Spanish Number Gym" title="Spanish Number Gym">&#128290;</a>
          <button type="button" class="practiceLaunchBtn" data-detail-action="leaderboard" aria-label="View leaderboard">&#127942;</button>
        </div>
        <div class="meaning">${escapeHtml(meaningInfo.meaning || "")}</div>
      </div>
      <div class="chips">${chipHtml}</div>
    </div>
    <div class="panel">
      <div class="twoCol">
        <section class="side" data-side="simple" ${simpleBlocks ? "" : "hidden"}>
          <div class="colHeader"><div class="h">Simple tenses (1–7)</div></div>
          ${simpleBlocks}
        </section>
        <section class="side" data-side="compound" ${compoundBlocks ? "" : "hidden"}>
          <div class="colHeader"><div class="h">Compound tenses (8–14)</div></div>
          ${compoundBlocks}
        </section>
      </div>
      <details class="tense tense--spaced imperativePanel tense--centerHead ${showImperative ? "" : "inactiveTenseBlock"}" open>
        <summary>
          <div class="summarySeam">
            <div class="summarySeamInner">
              <button
                type="button"
                class="tenseTitleBtn"
                data-guide-key="imperative"
                data-tense-raw="Imperative"
                data-verb-key="${verb._key}"
              ><div class="tenseTitle">Imperative</div></button>
            </div>
          </div>
          <button
            type="button"
            class="tenseCollapseBtn"
            aria-label="Collapse section"
            aria-expanded="true"
          >&minus;</button>
        </summary>
        <div class="pad"><div class="seamAnchor">${renderImperative(verb, regularComparison)}</div></div>
      </details>
      <details class="tense notesPanel tense--centerHead" open>
        <summary>
          <div class="summarySeam">
            <div class="summarySeamInner">
              <button
                type="button"
                class="tenseTitleBtn"
                data-guide-key=""
                data-tense-raw=""
                data-verb-key="${verb._key}"
              ><div class="tenseTitle">Notes</div></button>
            </div>
          </div>
          <button
            type="button"
            class="tenseCollapseBtn"
            aria-label="Collapse section"
            aria-expanded="true"
          >&minus;</button>
        </summary>
        <div class="pad">
          <div class="seamAnchor">
            <div class="seamCenter">
              <div class="sectionLabel">Pattern notes</div>
              <div class="mutedBlock">${escapeHtml(patternNotesForDisplay.join("\n") || "—")}</div>
              ${meaningInfo.caution ? `<div class="stackGapMd"></div><div class="sectionLabel">Usage caution</div><div class="mutedBlock">${escapeHtml(`Caution: ${meaningInfo.caution}`)}</div>` : ""}
              <div class="stackGapMd"></div>
              <div class="sectionLabel">Related words / expressions / examples</div>
              ${renderRelatedLines((verb.extras?.related || []).slice(0, 24))}
              <div class="stackGapMd"></div>
              ${renderSynAntLines(verb.extras?.syn || [], verb.extras?.ant || [])}
            </div>
          </div>
        </div>
      </details>
    </div>
  `;

  const contextToRender = (
    ACTIVE_HELP_CONTEXT &&
    ACTIVE_HELP_CONTEXT.verbKey === verb._key &&
    isGuideKeyEnabled(getGuideKeyFromContext(ACTIVE_HELP_CONTEXT))
  ) ? ACTIVE_HELP_CONTEXT : null;
  if (contextToRender) {
    setActiveHelperContext(contextToRender, true);
  } else if (COACH_SHOW_HELP) {
    clearActiveTenseSelection();
  } else {
    setActiveHelperContext(getDefaultHelperContextForVerb(verb), true);
  }
  bindCellInteractions(detail, verb);
  bindSectionHeaderInteractions(detail, verb);
  bindDetailActivityLaunch(detail);
  setTimeout(() => runAutoWidths(detail), 0);
  setTimeout(() => runAutoWidths(detail), 120);
  queueSidebarSync();
  setTimeout(queueSidebarSync, 0);
  setTimeout(queueSidebarSync, 120);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(queueSidebarSync).catch(queueSidebarSync);
  }
}

function bindCellInteractions(detailRoot, verb) {
  detailRoot.querySelectorAll(".formBtn[data-cell-key]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("inactiveTenseForm")) return;
      if (ACTIVE_EDITOR) return;
      const ctx = buildHelperContextFromButton(btn);
      if (ctx) {
        COACH_SHOW_HELP = false;
        setActiveHelperContext(ctx, false);
      }
      clearTimeout(CLICK_TIMER);
      CLICK_TIMER = setTimeout(() => {
        hidePopover();
        startInlineEdit(btn, verb);
      }, 220);
    });
    btn.addEventListener("dblclick", (e) => {
      if (btn.classList.contains("inactiveTenseForm")) return;
      e.preventDefault();
      e.stopPropagation();
      clearTimeout(CLICK_TIMER);
      if (ACTIVE_EDITOR) commitInlineEdit(0);
      const ctx = buildHelperContextFromButton(btn);
      if (ctx) {
        COACH_SHOW_HELP = false;
        setActiveHelperContext(ctx, true);
      }
      showPopover(btn, {
        verb: btn.dataset.verb,
        tense: btn.dataset.tense,
        person: btn.dataset.person,
        number: btn.dataset.number,
        form: btn.textContent.trim(),
        regularExpected: btn.dataset.regularExpected || ""
      });
    });
  });
}

function buildHelperContextFromTitleButton(btn, verb) {
  if (!btn) return null;
  const tenseRaw = cleanText(btn.dataset.tenseRaw || "");
  const guideKey = cleanText(btn.dataset.guideKey || "") || getGuideKeyFromContext({ tenseRaw });
  if (!guideKey) return null;
  return {
    guideKey,
    tenseRaw: tenseRaw || guideKey,
    person: "",
    number: "",
    cellKey: "",
    verbKey: btn.dataset.verbKey || verb?._key || CURRENT_VERB_KEY || ""
  };
}

function bindSectionHeaderInteractions(detailRoot, verb) {
  if (!detailRoot) return;

  detailRoot.querySelectorAll("details.tense > summary").forEach(summary => {
    summary.addEventListener("click", (e) => {
      e.preventDefault();
    });
    summary.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") e.preventDefault();
    });
  });

  detailRoot.querySelectorAll(".tenseCollapseBtn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const section = btn.closest("details.tense");
      if (!section) return;
      section.open = !section.open;
      btn.setAttribute("aria-expanded", section.open ? "true" : "false");
      btn.setAttribute("aria-label", section.open ? "Collapse section" : "Expand section");
      syncSidebarHeight();
    });
  });

  detailRoot.querySelectorAll(".tenseTitleBtn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const ctx = buildHelperContextFromTitleButton(btn, verb);
      if (!ctx) return;
      COACH_SHOW_HELP = false;
      setActiveHelperContext(ctx, true);
    });
  });
}

function getEditableCells() {
  return Array.from(document.querySelectorAll("#detail .formBtn[data-cell-key]"));
}

function getEditableCellsForNavigation(verbKey) {
  const verb = findVerbByKey(verbKey);
  const cells = getEditableCells();
  if (!verb || !cells.length) return cells;
  const byKey = new Map(cells.map(el => [el.dataset.cellKey, el]));
  return getVerbNavigationCellOrder(verb).map(cellKey => byKey.get(cellKey)).filter(Boolean);
}

function toUpperAccentChar(ch) {
  const map = {
    "\u00e1": "\u00c1",
    "\u00e9": "\u00c9",
    "\u00ed": "\u00cd",
    "\u00f3": "\u00d3",
    "\u00fa": "\u00da",
    "\u00f1": "\u00d1",
    "\u00fc": "\u00dc"
  };
  return map[ch] || ch;
}

function applySpanishCharShortcut(input, shortcut) {
  if (!input || !shortcut) return;
  const base = (shortcut.base || "").toLowerCase();
  let accent = shortcut.char || "";
  const value = input.value || "";
  const start = typeof input.selectionStart === "number" ? input.selectionStart : value.length;
  const end = typeof input.selectionEnd === "number" ? input.selectionEnd : start;
  const selected = value.slice(start, end);

  if (selected && selected.length === 1 && base && selected.toLowerCase() === base) {
    if (selected === selected.toUpperCase()) accent = toUpperAccentChar(accent);
    input.value = value.slice(0, start) + accent + value.slice(end);
    input.setSelectionRange(start + accent.length, start + accent.length);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  if (!selected && base && start > 0) {
    const prev = value[start - 1];
    if (prev && prev.toLowerCase() === base) {
      if (prev === prev.toUpperCase()) accent = toUpperAccentChar(accent);
      input.value = value.slice(0, start - 1) + accent + value.slice(start);
      input.setSelectionRange(start, start);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
  }

  input.value = value.slice(0, start) + accent + value.slice(end);
  const caret = start + accent.length;
  input.setSelectionRange(caret, caret);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function handleSpanishCharShortcut(e, input) {
  if (!(e.ctrlKey || e.metaKey) || !e.shiftKey || !input) return false;
  const letterKey = (e.key || "").toLowerCase();
  const letterShortcut = SPANISH_CHAR_SHORTCUTS_BY_LETTER[letterKey] || null;
  const numpadShortcut = SPANISH_CHAR_SHORTCUTS_NUMPAD[e.code || ""] || null;
  const codeShortcut = SPANISH_CHAR_SHORTCUTS_BY_CODE[e.code || ""] || null;
  const shortcut = letterShortcut || numpadShortcut || codeShortcut;
  if (!shortcut) return false;
  e.preventDefault();
  e.stopPropagation();
  applySpanishCharShortcut(input, shortcut);
  return true;
}

function getPracticeOverlaySpanishShortcutInput(e) {
  if (!isPracticeOverlayOpen()) return null;
  const target = e.target;
  const focusedInput = target && typeof target.closest === "function"
    ? target.closest("#practiceModal input[data-infinitive-game-input], #practiceModal input.practiceInput:not([disabled])")
    : null;
  if (focusedInput) return focusedInput;
  return document.querySelector("#practiceModal input[data-infinitive-game-input]");
}

function handlePracticeOverlaySpanishShortcutCapture(e) {
  const input = getPracticeOverlaySpanishShortcutInput(e);
  if (!input) return;
  if (handleSpanishCharShortcut(e, input)) input.focus();
}

function focusInputAtEnd(input) {
  if (!input || typeof input.focus !== "function") return;
  input.focus();
  const caret = String(input.value || "").length;
  if (typeof input.setSelectionRange === "function") {
    try {
      input.setSelectionRange(caret, caret);
    } catch {
      // Some input types do not allow explicit caret placement.
    }
  }
}

function startInlineEdit(btn, verb) {
  if (!btn || !verb) return;
  if (btn.classList.contains("inactiveTenseForm")) return;
  if (ACTIVE_EDITOR) commitInlineEdit(0);
  if (verb._source === "custom" && verb.locked) {
    alert("This custom verb is finalized (pending review) and locked for editing.");
    return;
  }
  const ctx = buildHelperContextFromButton(btn);
  if (ctx) {
    COACH_SHOW_HELP = false;
    setActiveHelperContext(ctx, true);
  }

  const rect = btn.getBoundingClientRect();
  const cs = window.getComputedStyle(btn);
  const input = document.createElement("input");
  input.type = "text";
  input.className = "inlineCellEditor";
  input.value = (btn.textContent || "").trim();
  input.style.width = `${Math.max(56, Math.ceil(rect.width) + 16)}px`;
  input.style.fontFamily = cs.fontFamily;
  input.style.fontSize = cs.fontSize;
  input.style.fontWeight = cs.fontWeight;
  input.style.fontStyle = cs.fontStyle;
  input.style.letterSpacing = cs.letterSpacing;
  input.style.lineHeight = cs.lineHeight;
  input.style.color = "#ff4500";
  input.style.textAlign = "left";

  const parent = btn.parentElement;
  if (!parent) return;
  btn.style.display = "none";
  parent.appendChild(input);
  focusInputAtEnd(input);

  ACTIVE_EDITOR = { input, btn, verbKey: verb._key, cellKey: btn.dataset.cellKey };
  input.addEventListener("keydown", (e) => {
    if (handleSpanishCharShortcut(e, input)) return;
    if (e.key === "Enter") {
      e.preventDefault();
      commitInlineEdit(0);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      cancelInlineEdit();
      return;
    }
    if (e.key === "Tab" || e.code === "Tab" || e.keyCode === 9) {
      e.preventDefault();
      e.stopPropagation();
      commitInlineEdit(e.shiftKey ? -1 : 1);
    }
  });
  input.addEventListener("blur", () => {
    // Defer blur-commit one tick so Tab key navigation can run first.
    setTimeout(() => {
      if (ACTIVE_EDITOR && ACTIVE_EDITOR.input === input) commitInlineEdit(0);
    }, 0);
  });
}

function commitInlineEdit(moveDelta) {
  if (!ACTIVE_EDITOR) return;
  const { input, btn, verbKey, cellKey } = ACTIVE_EDITOR;
  const newValue = normalizeUserCellInput(input.value);
  input.remove();
  btn.style.display = "";
  btn.innerHTML = renderCellText(newValue);
  ACTIVE_EDITOR = null;

  setDraftCellValue(verbKey, cellKey, newValue);
  const verb = findVerbByKey(verbKey);
  if (verb) {
    const canonical = buildCanonicalCellMap(verb);
    const draftCls = getDraftEditClass(verb, cellKey, newValue, canonical[cellKey] || "");
    btn.classList.remove("checkCorrect", "checkWarn", "checkBad", "draftEdited");
    if (draftCls) btn.classList.add(draftCls);
  }
  const detail = document.getElementById("detail");
  if (detail) runAutoWidths(detail);

  if (!moveDelta) return;
  const cells = getEditableCellsForNavigation(verbKey);
  const idx = cells.findIndex(el => el.dataset.cellKey === cellKey);
  if (idx < 0) return;
  let nextIdx = idx;
  while (true) {
    nextIdx += moveDelta;
    if (nextIdx < 0 || nextIdx >= cells.length) return;
    const next = cells[nextIdx];
    if (!next) return;
    const nextKey = next.dataset.cellKey;
    // In normal progression, imperative "yo" is intentionally skipped.
    if (nextKey === imperativeCellKey("yo") && cellKey !== imperativeCellKey("yo")) {
      continue;
    }
    const nextVerb = findVerbByKey(next.dataset.verbKey);
    if (nextVerb) {
      startInlineEdit(next, nextVerb);
      return;
    }
  }
}

function cancelInlineEdit() {
  if (!ACTIVE_EDITOR) return;
  ACTIVE_EDITOR.input.remove();
  ACTIVE_EDITOR.btn.style.display = "";
  ACTIVE_EDITOR = null;
}

function checkCurrentVerb() {
  const verb = findVerbByKey(CURRENT_VERB_KEY);
  if (!verb) return;
  const expected = getExpectedMap(verb);
  if (!expected || !Object.keys(expected).length) {
    alert("No answer key available for this verb yet. You can still practice in freeform mode.");
    return;
  }

  const canonical = buildCanonicalCellMap(verb);
  const statusByCell = {};
  const summary = { correct: 0, accent_warning: 0, incorrect: 0, empty: 0, total: 0 };
  getVerbCellOrder(verb, { visibleOnly: true }).forEach(cellKey => {
    const exp = expected[cellKey] || "";
    const user = getDisplayCellValue(verb, cellKey, canonical[cellKey] || "");
    const status = compareUserToExpected(user, exp);
    statusByCell[cellKey] = status;
    summary[status] += 1;
    summary.total += 1;
  });

  APP_STATE.check_results[verb._key] = {
    checked_at: new Date().toISOString(),
    status_by_cell: statusByCell,
    summary
  };
  scheduleSave();
  renderDetail(verb._key);
  alert(`Check complete: ${summary.correct} correct, ${summary.accent_warning} accent warning, ${summary.incorrect} incorrect, ${summary.empty} empty.`);
}

function revealAnswersForCurrentVerb() {
  const verb = findVerbByKey(CURRENT_VERB_KEY);
  if (!verb) return;
  const expected = getExpectedMap(verb);
  if (!expected || !Object.keys(expected).length) {
    alert("No answer key available to reveal for this verb.");
    return;
  }
  const visibleExpected = {};
  getVerbCellOrder(verb, { visibleOnly: true }).forEach(cellKey => {
    visibleExpected[cellKey] = expected[cellKey] || "";
  });
  setDraftValues(verb._key, visibleExpected);
  renderDetail(verb._key);
}

function clearCurrentVerbToBlanks() {
  const verb = findVerbByKey(CURRENT_VERB_KEY);
  if (!verb) return;
  const blankMap = {};
  getVerbCellOrder(verb, { visibleOnly: true }).forEach(cellKey => {
    if (cellKey === imperativeCellKey("yo")) return;
    blankMap[cellKey] = "";
  });
  setDraftValues(verb._key, blankMap);
  renderDetail(verb._key);
}

function practiceOverlayEls() {
  return {
    overlay: document.getElementById("practiceOverlay"),
    modal: document.getElementById("practiceModal")
  };
}

function isPracticeOverlayOpen() {
  const { overlay } = practiceOverlayEls();
  return !!(overlay && !overlay.hidden);
}

function showPracticeModal(title, meta, bodyHtml, options = {}) {
  const { overlay, modal } = practiceOverlayEls();
  if (!overlay || !modal) return;
  if (overlay.hidden) PRACTICE_PREVIOUS_FOCUS = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  PRACTICE_STATE.modalLocked = !!options.locked;
  modal.innerHTML = `
    <div class="practiceModalHead">
      <div>
        <div id="practiceModalTitle" class="practiceTitle">${escapeHtml(title)}</div>
        ${meta ? `<div class="practiceMeta">${escapeHtml(meta)}</div>` : ""}
      </div>
      ${PRACTICE_STATE.modalLocked ? "" : `<button type="button" class="practiceCloseBtn" data-practice-close>Close</button>`}
    </div>
    <div class="practiceModalBody">${bodyHtml}</div>
  `;
  overlay.hidden = false;
  bindPracticeModalInteractions();
  setTimeout(() => {
    const focusTarget = modal.querySelector("[autofocus]") ||
      modal.querySelector("button, input, select, textarea, [tabindex]:not([tabindex='-1'])") ||
      modal;
    focusTarget.focus();
  }, 0);
}

function hidePracticeModal() {
  const { overlay, modal } = practiceOverlayEls();
  if (!overlay || !modal) return;
  PRACTICE_STATE.modalLocked = false;
  overlay.hidden = true;
  modal.innerHTML = "";
  if (PRACTICE_PREVIOUS_FOCUS?.isConnected) PRACTICE_PREVIOUS_FOCUS.focus();
  PRACTICE_PREVIOUS_FOCUS = null;
}

function focusVerbBrowser() {
  hidePracticeModal();
  const search = document.getElementById("q");
  const listCard = search?.closest(".listCard");
  listCard?.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => {
    search?.focus();
    search?.select();
  }, 150);
}

function handleSidebarAction(action) {
  const selectedAction = String(action || "");
  if (selectedAction === "weekly") {
    openWeeklyCourseIntro();
  } else if (selectedAction === "practice") {
    resetPracticeChallengeWeekDefault();
    renderPracticeSetup(CURRENT_VERB_KEY, { useCurrentChallengeDefault: true });
  } else if (selectedAction === "flashcards") {
    renderFlashcardSetup();
  } else if (selectedAction === "recall") {
    renderInfinitiveGameSetup();
  } else if (selectedAction === "leaderboard") {
    PRACTICE_STATE.verbKey = CURRENT_VERB_KEY;
    viewCombinedLeaderboard(PRACTICE_STATE.combinedLeaderboardFilters);
  } else if (selectedAction === "browse") {
    focusVerbBrowser();
  }
}

function bindSidebarNavigation() {
  document.querySelectorAll("[data-sidebar-action]").forEach(button => {
    button.addEventListener("click", () => handleSidebarAction(button.dataset.sidebarAction));
  });
}

function hasPracticeAnswerKey(verb) {
  const expected = getExpectedMap(verb);
  return !!(verb && expected && Object.keys(expected).length);
}

function practiceSelectionKeys(keys, options = {}) {
  const allowEmpty = !!options.allowEmpty;
  const source = Array.isArray(keys) ? keys : (PRACTICE_STATE.selectedKeys || PRACTICE_DEFAULT_TENSE_KEYS);
  const allowed = new Set(TENSE_SELECTION_ALL_KEYS);
  const out = [];
  source.forEach(key => {
    const value = String(key || "");
    if (!allowed.has(value) || out.includes(value)) return;
    out.push(value);
  });
  if (out.length || allowEmpty) return out;
  return [...PRACTICE_DEFAULT_TENSE_KEYS];
}

function renderPracticeTenseOptions(selectedKeys) {
  const selected = new Set(practiceSelectionKeys(selectedKeys));
  return TENSE_SELECTION_ALL_KEYS.map(key => `
    <label class="practiceOption">
      <input type="checkbox" data-practice-tense="${escapeHtml(key)}" ${selected.has(key) ? "checked" : ""}>
      <span>${escapeHtml(TENSE_SELECTION_LABELS[key] || key)}</span>
    </label>
  `).join("");
}

function getPracticeSelectedKeysFromModal() {
  const checked = Array.from(document.querySelectorAll("#practiceModal input[data-practice-tense]:checked"))
    .map(input => input.dataset.practiceTense || "")
    .filter(Boolean);
  return practiceSelectionKeys(checked, { allowEmpty: true });
}

function sanitizePracticePlayerName(value) {
  return cleanText(value || "")
    .replace(/[^\p{L}\p{N} ._'-]/gu, "")
    .replace(/\s+/g, " ")
    .slice(0, 24)
    .trim();
}

function loadPracticePlayerName() {
  try {
    return "";
  } catch {
    return "";
  }
}

function savePracticePlayerName(name) {
  const cleaned = sanitizePracticePlayerName(name);
  if (!cleaned) return "";
  try {
    localStorage.setItem(PRACTICE_PLAYER_KEY, cleaned);
  } catch {
    // ignore localStorage write issues
  }
  return cleaned;
}

function renderPracticePlayerControls(value = PRACTICE_STATE.playerName || "") {
  const current = sanitizePracticePlayerName(value);
  const presetMatch = PRACTICE_PLAYER_PRESETS.includes(current);
  const customValue = presetMatch ? "" : current;
  const options = PRACTICE_PLAYER_PRESETS.map(name => `
    <label class="practiceOption">
      <input
        type="radio"
        name="practicePlayerPreset"
        data-practice-player-preset="${escapeHtml(name)}"
        ${current === name ? "checked" : ""}
      >
      <span>${escapeHtml(name)}</span>
    </label>
  `).join("");
  return `
    <div class="practiceOptionsGrid">
      ${options}
      <label class="practiceOption">
        <input
          type="radio"
          name="practicePlayerPreset"
          data-practice-player-preset="custom"
          ${presetMatch ? "" : "checked"}
        >
        <span>Other</span>
      </label>
    </div>
    <div class="practicePlayerCustom">
      <input
        class="practiceTextInput"
        type="text"
        data-practice-player-custom
        value="${escapeHtml(customValue)}"
        placeholder="Player name"
        maxlength="24"
        autocomplete="name"
        spellcheck="false"
      >
    </div>
  `;
}

function getPracticePlayerNameFromModal() {
  const selected = document.querySelector("#practiceModal input[data-practice-player-preset]:checked")?.dataset.practicePlayerPreset || "";
  const rawName = selected === "custom"
    ? document.querySelector("#practiceModal [data-practice-player-custom]")?.value || ""
    : selected;
  return sanitizePracticePlayerName(rawName);
}

function sanitizeFlashcardPasscode(value) {
  return String(value || "").trim().slice(0, 64);
}

function flashcardAccountSessionKey(playerName) {
  const key = flashcardProfileKey(playerName);
  return key ? `${FLASHCARD_PASSCODE_SESSION_PREFIX}${key}` : "";
}

function flashcardSessionTokenKey(playerName) {
  const key = flashcardProfileKey(playerName);
  return key ? `${FLASHCARD_SESSION_TOKEN_PREFIX}${key}` : "";
}

function loadLearnerSessionToken(playerName) {
  const storageKey = flashcardSessionTokenKey(playerName);
  if (!storageKey) return "";
  try {
    return String(sessionStorage.getItem(storageKey) || "");
  } catch {
    return "";
  }
}

function saveLearnerSessionToken(playerName, token) {
  const storageKey = flashcardSessionTokenKey(playerName);
  const cleaned = String(token || "");
  if (!storageKey || !cleaned) return cleaned;
  try {
    sessionStorage.setItem(storageKey, cleaned);
    const legacyPasscodeKey = flashcardAccountSessionKey(playerName);
    if (legacyPasscodeKey) sessionStorage.removeItem(legacyPasscodeKey);
  } catch {
    // The in-memory account still keeps the current session usable.
  }
  return cleaned;
}

function learnerCredentials(playerName, passcode = "") {
  const account = getFlashcardAccountFor(playerName);
  const sessionToken = String(account?.sessionToken || loadLearnerSessionToken(playerName) || "");
  return sessionToken
    ? { playerName, sessionToken }
    : { playerName, passcode: sanitizeFlashcardPasscode(passcode || account?.passcode || loadFlashcardPasscode(playerName)) };
}

function hasLearnerCredentials(playerName, passcode = "") {
  const credentials = learnerCredentials(playerName, passcode);
  return !!credentials.sessionToken || sanitizeFlashcardPasscode(passcode || credentials.passcode).length >= 4;
}

function captureLearnerSession(playerName, accountPayload) {
  const sessionToken = saveLearnerSessionToken(playerName, accountPayload?.sessionToken || "");
  if (sessionToken) setFlashcardAccountStatus(PRACTICE_STATE.flashcardAccount?.status || "synced", PRACTICE_STATE.flashcardAccount?.message || "", { sessionToken });
  return sessionToken;
}

function loadFlashcardPasscode(playerName) {
  const storageKey = flashcardAccountSessionKey(playerName);
  if (!storageKey) return "";
  try {
    return sanitizeFlashcardPasscode(sessionStorage.getItem(storageKey) || "");
  } catch {
    return "";
  }
}

function getFlashcardPasscodeFromModal() {
  return sanitizeFlashcardPasscode(document.querySelector("#practiceModal [data-flashcard-passcode]")?.value || "");
}

function clearFlashcardPasscode(playerName) {
  const storageKey = flashcardAccountSessionKey(playerName);
  const sessionTokenKey = flashcardSessionTokenKey(playerName);
  if (!storageKey && !sessionTokenKey) return;
  try {
    if (storageKey) sessionStorage.removeItem(storageKey);
    if (sessionTokenKey) sessionStorage.removeItem(sessionTokenKey);
  } catch {
    // Session storage is optional.
  }
}

function getFlashcardAccountFor(playerName) {
  const account = PRACTICE_STATE.flashcardAccount || {};
  const cleaned = sanitizePracticePlayerName(playerName);
  return account.playerName === cleaned ? account : null;
}

function setFlashcardAccountStatus(status, message = "", updates = {}) {
  PRACTICE_STATE.flashcardAccount = {
    ...(PRACTICE_STATE.flashcardAccount || {}),
    status,
    message,
    ...updates
  };
}

function renderFlashcardAccountControls(playerName, passcode = "") {
  const account = getFlashcardAccountFor(playerName);
  const status = account?.status || "idle";
  const signedIn = account?.authenticated && account?.playerName === sanitizePracticePlayerName(playerName);
  const message = account?.message || "New passcodes need 8+ characters; existing learner passcodes still work.";
  const statusClass = status === "synced"
    ? "flashcardAccountStatus flashcardAccountStatus--good"
    : status === "error"
      ? "flashcardAccountStatus flashcardAccountStatus--bad"
      : "flashcardAccountStatus";
  return `
    <div class="flashcardAccountControls">
      <label class="practiceField">
        <span>Passcode</span>
        <input
          class="practiceTextInput"
          type="password"
          data-flashcard-passcode
          value="${escapeHtml(passcode)}"
          placeholder="Create or enter passcode"
          minlength="4"
          maxlength="64"
          autocomplete="current-password"
          spellcheck="false"
        >
      </label>
      <div class="${statusClass}" data-flashcard-account-status role="status" aria-live="polite">${escapeHtml(message)}</div>
      <div class="learnerAccountActions">
        ${signedIn
          ? `<button type="button" class="practiceSecondaryBtn learnerSwitchBtn" data-learner-logout>Switch learner</button>`
          : `<button type="button" class="practiceSecondaryBtn learnerRecoveryBtn" data-learner-recovery-toggle aria-expanded="false">Forgot passcode?</button>`}
      </div>
      <div class="learnerRecoveryPanel" data-learner-recovery-panel hidden>
        <div class="learnerRecoveryIntro">
          <strong>Owner account recovery</strong>
          <span>Set a new learner passcode without deleting progress or leaderboard scores.</span>
        </div>
        <label class="practiceField">
          <span>Owner recovery key</span>
          <input
            class="practiceTextInput"
            type="password"
            data-learner-recovery-key
            placeholder="Enter the separate owner key"
            maxlength="256"
            autocomplete="off"
            spellcheck="false"
          >
        </label>
        <label class="practiceField">
          <span>New passcode</span>
          <input
            class="practiceTextInput"
            type="password"
            data-learner-new-passcode
            placeholder="At least 8 characters"
            minlength="8"
            maxlength="64"
            autocomplete="new-password"
            spellcheck="false"
          >
        </label>
        <label class="practiceField">
          <span>Confirm new passcode</span>
          <input
            class="practiceTextInput"
            type="password"
            data-learner-confirm-passcode
            placeholder="Enter it again"
            minlength="8"
            maxlength="64"
            autocomplete="new-password"
            spellcheck="false"
          >
        </label>
        <button type="button" class="practiceActionBtn learnerRecoverySubmit" data-learner-recovery-submit>Reset passcode</button>
      </div>
    </div>
  `;
}

function getPracticeTabOrderFromModal() {
  const selected = document.querySelector("#practiceModal input[data-practice-tab-order]:checked")?.dataset.practiceTabOrder;
  return selected === "row" ? "row" : "column";
}

function renderPracticeTabOrderOptions(value = PRACTICE_STATE.tabOrder || "column") {
  const options = [
    ["column", "One verb at a time"],
    ["row", "Same form across verbs"]
  ];
  return options.map(([optionValue, label]) => `
    <label class="practiceOption">
      <input
        type="radio"
        name="practiceTabOrder"
        data-practice-tab-order="${optionValue}"
        ${value === optionValue ? "checked" : ""}
      >
      <span>${label}</span>
    </label>
  `).join("");
}

function practiceInputKey(verbKey, cellKey) {
  return `${verbKey}::${cellKey}`;
}

function getPracticeVerbs() {
  const keys = PRACTICE_STATE.verbKeys?.length ? PRACTICE_STATE.verbKeys : [PRACTICE_STATE.verbKey];
  return keys.map(findVerbByKey).filter(Boolean);
}

function defaultPracticeExtraSlots(primaryVerb) {
  const regularPatterns = ["regular-ar", "regular-er", "regular-ir"];
  const primaryPattern = inferPatternCategory(primaryVerb);
  const preferred = regularPatterns.filter(pattern => pattern !== primaryPattern);
  const order = preferred.concat(regularPatterns.filter(pattern => !preferred.includes(pattern)));
  return [0, 1].map(idx => ({
    enabled: false,
    query: "",
    pattern: order[idx] || "all",
    tag: "essential55"
  }));
}

function ensurePracticeSetupSlots(primaryVerb) {
  if (
    PRACTICE_STATE.setupBaseVerbKey === primaryVerb._key &&
    Array.isArray(PRACTICE_STATE.extraVerbSlots) &&
    PRACTICE_STATE.extraVerbSlots.length === 2
  ) {
    return;
  }
  PRACTICE_STATE.setupBaseVerbKey = primaryVerb._key;
  PRACTICE_STATE.extraVerbSlots = defaultPracticeExtraSlots(primaryVerb);
}

function renderPracticePatternOptions(value) {
  const options = [
    ["all", "Any pattern"],
    ["regular-ar", "Regular -ar"],
    ["regular-er", "Regular -er"],
    ["regular-ir", "Regular -ir"],
    ["irregular", "Irregular"],
    ["other", "Other"]
  ];
  return options.map(([optionValue, label]) => (
    `<option value="${optionValue}" ${value === optionValue ? "selected" : ""}>${label}</option>`
  )).join("");
}

function renderPracticeTagOptions(value) {
  const options = [
    ["all", "Any set"],
    ["core501", "501 source"],
    ["essential55", "55 Essential"],
    ["custom", "Custom"],
    ["slang", "Slang"],
    ["explicit", "Explicit"],
    ["example", "Examples"]
  ];
  return options.map(([optionValue, label]) => (
    `<option value="${optionValue}" ${value === optionValue ? "selected" : ""}>${label}</option>`
  )).join("");
}

function renderPracticeVerbDatalist() {
  const options = getAllVerbs()
    .filter(hasPracticeAnswerKey)
    .map(verb => `<option value="${escapeHtml(verb.infinitive)}" label="#${getDisplayVerbNumber(verb)} ${escapeHtml(verb.meaning_en || "")}"></option>`)
    .join("");
  return `<datalist id="practiceVerbChoices">${options}</datalist>`;
}

function renderPracticeExtraVerbControls(primaryVerb) {
  ensurePracticeSetupSlots(primaryVerb);
  const slots = PRACTICE_STATE.extraVerbSlots;
  return `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Verbs</div>
      <div class="practiceSetupGrid">
        <div class="practiceLockedVerb">
          <div class="practiceSetupLabel">Active verb</div>
          <div class="practiceSetupVerb">${escapeHtml(primaryVerb.infinitive)} <span class="pill">#${getDisplayVerbNumber(primaryVerb)}</span></div>
        </div>
        ${slots.map((slot, idx) => `
          <div class="practiceExtraSlot">
            <label class="practiceSlotToggle">
              <input type="checkbox" data-practice-extra-enabled="${idx}" ${slot.enabled ? "checked" : ""}>
              <span>Extra verb ${idx + 2}</span>
            </label>
            <div class="practiceSlotControls">
              <div class="practiceField">
                <label for="practiceExtraVerb${idx}">Specific verb</label>
                <input
                  id="practiceExtraVerb${idx}"
                  class="practiceTextInput"
                  type="text"
                  list="practiceVerbChoices"
                  data-practice-extra-query="${idx}"
                  value="${escapeHtml(slot.query || "")}"
                  placeholder="Random from filters"
                  autocomplete="off"
                  spellcheck="false"
                >
              </div>
              <div class="practiceField">
                <label for="practiceExtraPattern${idx}">Pattern</label>
                <select id="practiceExtraPattern${idx}" class="practiceSelect" data-practice-extra-pattern="${idx}">
                  ${renderPracticePatternOptions(slot.pattern || "all")}
                </select>
              </div>
              <div class="practiceField">
                <label for="practiceExtraTag${idx}">Set</label>
                <select id="practiceExtraTag${idx}" class="practiceSelect" data-practice-extra-tag="${idx}">
                  ${renderPracticeTagOptions(slot.tag || "all")}
                </select>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
      ${renderPracticeVerbDatalist()}
    </div>
  `;
}

function getPracticeExtraSlotsFromModal() {
  return [0, 1].map(idx => ({
    enabled: !!document.querySelector(`#practiceModal [data-practice-extra-enabled="${idx}"]`)?.checked,
    query: normalizeUserCellInput(document.querySelector(`#practiceModal [data-practice-extra-query="${idx}"]`)?.value || ""),
    pattern: document.querySelector(`#practiceModal [data-practice-extra-pattern="${idx}"]`)?.value || "all",
    tag: document.querySelector(`#practiceModal [data-practice-extra-tag="${idx}"]`)?.value || "all"
  }));
}

function parsePracticeVerbInput(input) {
  const cleaned = cleanText(input || "");
  if (!cleaned) return null;
  const idMatch = cleaned.match(/^#?(\d{1,6})$/);
  if (idMatch) {
    const idNum = Number(idMatch[1]);
    return getAllVerbs().find(v => Number(v.id) === idNum) || null;
  }
  return findVerbByInfinitive(cleaned);
}

function getPracticeCandidateVerbs(filters = {}) {
  const pattern = filters.pattern ?? PRACTICE_STATE.nextPatternFilter ?? "all";
  const tag = filters.tag ?? PRACTICE_STATE.nextTagFilter ?? "all";
  const excludeKeys = new Set(filters.excludeKeys || []);
  return getAllVerbs().filter(verb => {
    if (!hasPracticeAnswerKey(verb)) return false;
    if (excludeKeys.has(verb._key)) return false;
    if (verb._source === "example" && tag !== "example") return false;
    if (pattern !== "all" && inferPatternCategory(verb) !== pattern) return false;
    const tags = getVerbTags(verb);
    if (tag !== "all" && !tags.includes(tag)) return false;
    return true;
  });
}

function choosePracticeCandidate(filters, excludeKeys) {
  const candidates = getPracticeCandidateVerbs({ ...filters, excludeKeys: Array.from(excludeKeys || []) });
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function resolvePracticeVerbKeysFromSlotConfigs(baseVerbKey, slotConfigs) {
  const primaryVerb = findVerbByKey(baseVerbKey);
  if (!primaryVerb || !hasPracticeAnswerKey(primaryVerb)) return null;
  const selected = [primaryVerb];
  const usedKeys = new Set([primaryVerb._key]);

  for (const slot of slotConfigs || []) {
    if (!slot.enabled) continue;
    let verb = null;
    if (slot.query) {
      verb = parsePracticeVerbInput(slot.query);
      if (!verb) {
        alert(`Could not find "${slot.query}".`);
        return null;
      }
      if (!hasPracticeAnswerKey(verb)) {
        alert(`No answer key is available for ${verb.infinitive} yet.`);
        return null;
      }
      if (usedKeys.has(verb._key)) {
        alert(`${verb.infinitive} is already in this practice set.`);
        return null;
      }
    } else {
      verb = choosePracticeCandidate({ pattern: slot.pattern || "all", tag: slot.tag || "all" }, usedKeys);
      if (!verb) {
        alert("No extra verb matches those filters.");
        return null;
      }
    }
    selected.push(verb);
    usedKeys.add(verb._key);
  }

  return selected.map(verb => verb._key);
}

function resolveChallengeVerbKeys(challenge) {
  if (!challenge?.verbs?.length) return [];
  return challenge.verbs
    .map(name => findVerbByInfinitive(name))
    .filter(verb => verb && hasPracticeAnswerKey(verb))
    .map(verb => verb._key);
}

function getCurrentPracticeChallenge() {
  return PRACTICE_CHALLENGE_PROGRAM?.current ? PRACTICE_CHALLENGE_PROGRAM.current(new Date()) : null;
}

function getPracticeChallengeByWeek(week) {
  return PRACTICE_CHALLENGE_PROGRAM?.byWeek ? PRACTICE_CHALLENGE_PROGRAM.byWeek(week) : null;
}

function getPracticeChallengeForWeek(week) {
  const n = Number(week) || 0;
  if (!n) return null;
  if (PRACTICE_CHALLENGE_PROGRAM?.forWeek) {
    return PRACTICE_CHALLENGE_PROGRAM.forWeek(n, new Date());
  }
  return getPracticeChallengeByWeek(n);
}

function getSelectedPracticeChallenge() {
  const overrideWeek = Number(PRACTICE_STATE.challengeWeekOverride) || 0;
  const overrideChallenge = overrideWeek ? getPracticeChallengeForWeek(overrideWeek) : null;
  return overrideChallenge || getCurrentPracticeChallenge() || getPracticeChallengeForWeek(1);
}

function resetPracticeChallengeWeekDefault() {
  PRACTICE_STATE.challengeWeekOverride = "";
}

function getPracticeChallengeLabel(challenge) {
  return PRACTICE_CHALLENGE_PROGRAM?.label ? PRACTICE_CHALLENGE_PROGRAM.label(challenge) : "";
}

function getPracticeChallengeTenseKeys(challenge) {
  return practiceSelectionKeys(challenge?.tenseKeys?.length ? challenge.tenseKeys : PRACTICE_DEFAULT_TENSE_KEYS);
}

function sameStringSet(left, right) {
  const a = (left || []).map(value => String(value || ""));
  const b = (right || []).map(value => String(value || ""));
  if (a.length !== b.length) return false;
  const bSet = new Set(b);
  return a.every(value => bSet.has(value));
}

function isCurrentChallengeDefaultSelection(verbKeys, selectedKeys) {
  const challenge = getSelectedPracticeChallenge();
  const currentVerbKeys = resolveChallengeVerbKeys(challenge);
  if (!challenge || currentVerbKeys.length !== 3) return false;
  return (
    sameStringSet(verbKeys, currentVerbKeys) &&
    sameStringSet(practiceSelectionKeys(selectedKeys), getPracticeChallengeTenseKeys(challenge))
  );
}

function getPracticeChallengeForEntry(entry) {
  if (entry?.challenge) return entry.challenge;
  if (!PRACTICE_CHALLENGE_PROGRAM?.matchingChallenge) return null;
  const verbs = Array.isArray(entry?.verbLabels)
    ? entry.verbLabels.map(label => label.infinitive).filter(Boolean)
    : [];
  return PRACTICE_CHALLENGE_PROGRAM.matchingChallenge(verbs, entry?.selectedKeys || []);
}

function getPracticeChallengeForVerbs(verbs, selectedKeys = null) {
  if (PRACTICE_CHALLENGE_PROGRAM?.matchingChallenge && selectedKeys?.length) {
    const infinitives = (verbs || []).map(verb => verb?.infinitive).filter(Boolean);
    const matched = PRACTICE_CHALLENGE_PROGRAM.matchingChallenge(infinitives, selectedKeys);
    if (matched) return matched;
  }
  if (!PRACTICE_CHALLENGE_PROGRAM?.WEEKS || !PRACTICE_CHALLENGE_PROGRAM?.sameSet) return null;
  const infinitives = (verbs || []).map(verb => verb?.infinitive).filter(Boolean);
  if (!infinitives.length) return null;
  return PRACTICE_CHALLENGE_PROGRAM.WEEKS.find(challenge => (
    PRACTICE_CHALLENGE_PROGRAM.sameSet(infinitives, challenge.verbs)
  )) || null;
}

function applyCurrentPracticeChallengeDefault() {
  const challenge = getSelectedPracticeChallenge();
  const verbKeys = resolveChallengeVerbKeys(challenge);
  if (!challenge || verbKeys.length !== 3) return null;
  setPracticeSlotsFromVerbKeys(verbKeys);
  PRACTICE_STATE.selectedKeys = getPracticeChallengeTenseKeys(challenge);
  PRACTICE_STATE.verbKeys = verbKeys;
  return { challenge, verbKeys };
}

function renderPracticeChallengeWeekSelector(selectedChallenge) {
  const weeks = PRACTICE_CHALLENGE_PROGRAM?.WEEKS || [];
  if (!weeks.length) return "";
  const selectedWeek = String(selectedChallenge?.week || "");
  const currentWeek = String(getCurrentPracticeChallenge()?.week || "");
  const options = weeks.map(challenge => {
    const verbs = (challenge.verbs || []).join(" / ");
    const currentNote = currentWeek && String(challenge.week) === currentWeek ? " (current)" : "";
    return `<option value="${escapeHtml(String(challenge.week))}" ${String(challenge.week) === selectedWeek ? "selected" : ""}>Week ${escapeHtml(String(challenge.week))}: ${escapeHtml(verbs)}${escapeHtml(currentNote)}</option>`;
  }).join("");
  return `
    <label class="practiceChallengeWeekPicker">
      <span>Challenge week</span>
      <select data-practice-challenge-week>${options}</select>
    </label>
  `;
}

function renderPracticeChallengeSetupPanel(challenge) {
  if (!challenge) return "";
  const cycleNote = challenge.cycleId && challenge.cycleId !== "beginner"
    ? `<div class="practiceChallengeFocus">This rotation uses ${escapeHtml(String(challenge.cycleLabel || "").toLowerCase())} tense coverage.</div>`
    : "";
  return `
    <div class="practicePanel practiceChallengePanel">
      <div class="practiceSectionTitle">${escapeHtml(getPracticeChallengeLabel(challenge))}</div>
      ${renderPracticeChallengeWeekSelector(challenge)}
      <div class="practiceChallengeFocus">${escapeHtml(challenge.focus || "")}</div>
      ${cycleNote}
    </div>
  `;
}

function renderPracticeSetup(verbKey = CURRENT_VERB_KEY, options = {}) {
  const appliedChallenge = options.useCurrentChallengeDefault ? applyCurrentPracticeChallengeDefault() : null;
  const setupVerbKey = appliedChallenge?.verbKeys?.[0] || verbKey;
  const setupVerb = findVerbByKey(setupVerbKey);
  if (!setupVerb) return;
  if (!hasPracticeAnswerKey(setupVerb)) {
    alert("No answer key is available for this verb yet.");
    return;
  }
  PRACTICE_STATE.verbKey = setupVerb._key;
  PRACTICE_STATE.setupSkipsIntro = !!options.skipIntroOnStart;
  const playerName = sanitizePracticePlayerName(PRACTICE_STATE.playerName || "");
  const passcode = sanitizeFlashcardPasscode(getFlashcardAccountFor(playerName)?.passcode || loadFlashcardPasscode(playerName));
  const body = `
    ${renderPracticeChallengeSetupPanel(appliedChallenge?.challenge)}
    <div class="practicePanel">
      <div class="practiceSectionTitle">Player</div>
      ${renderPracticePlayerControls(playerName)}
      ${renderFlashcardAccountControls(playerName, passcode)}
    </div>
    <div class="practiceActions practiceActions--primary">
      <button type="button" class="practiceActionBtn" data-practice-start>Start</button>
    </div>
    <details class="practiceAdvancedDetails">
      <summary>Options</summary>
      <div class="practiceAdvancedBody">
        ${renderPracticeExtraVerbControls(setupVerb)}
        <div class="practicePanel">
          <div class="practiceSectionTitle">Tenses</div>
          <div class="practiceOptionsGrid">${renderPracticeTenseOptions(PRACTICE_STATE.selectedKeys)}</div>
        </div>
        <div class="practicePanel">
          <div class="practiceSectionTitle">Input order</div>
          <div class="practiceOptionsGrid practiceOptionsGrid--two">${renderPracticeTabOrderOptions(PRACTICE_STATE.tabOrder)}</div>
        </div>
        <div class="practiceActions">
          ${PRACTICE_STATE.attempts.length ? `<button type="button" class="practiceSecondaryBtn" data-practice-summary>Session summary</button>` : ""}
          <button type="button" class="practiceSecondaryBtn" data-practice-reset-session>New session</button>
          <button type="button" class="practiceSecondaryBtn" data-leaderboard-view>View leaderboard</button>
        </div>
      </div>
    </details>
  `;
  showPracticeModal("Conjugation practice setup", `${setupVerb.infinitive} #${getDisplayVerbNumber(setupVerb)}`, body);
}

function formatPracticeIntroTenses(keys) {
  return practiceSelectionKeys(keys)
    .map(key => TENSE_SELECTION_LABELS[key] || key)
    .join(", ");
}

function renderPracticeIntroTenseHelp(keys) {
  const rows = practiceSelectionKeys(keys)
    .map(key => {
      const label = TENSE_SELECTION_LABELS[key] || key;
      const help = PRACTICE_TENSE_INTRO_HELP[key] || "";
      return `
        <div class="practiceIntroTenseRow">
          <div class="practiceIntroTenseName">${escapeHtml(label)}</div>
          <div class="practiceIntroTenseMeaning">${escapeHtml(help)}</div>
        </div>
      `;
    })
    .join("");
  if (!rows) return "";
  return `
    <div class="practiceIntroTenseHelp">
      <div class="practiceSectionTitle">Tense guide</div>
      <div class="practiceIntroTenseRows">${rows}</div>
    </div>
  `;
}

function normalizePracticeIntroMedia(intro) {
  const source = Array.isArray(intro?.media)
    ? intro.media
    : [
      ...(Array.isArray(intro?.videos) ? intro.videos : (intro?.video ? [intro.video] : [])),
      ...(Array.isArray(intro?.audios) ? intro.audios : (intro?.audio ? [intro.audio] : []))
    ];
  return source
    .map(item => {
      const src = typeof item === "string" ? item : item?.src;
      if (!src) return null;
      const explicitType = typeof item === "object" ? String(item.type || item.kind || "").toLowerCase() : "";
      const isAudio = explicitType === "audio" || /\.mp3(?:$|[?#])/i.test(src);
      return {
        src,
        mediaType: isAudio ? "audio" : "video",
        mime: typeof item === "object" && item.mime
          ? item.mime
          : (isAudio ? "audio/mpeg" : "video/mp4"),
        title: typeof item === "object" ? item.title || "" : ""
      };
    })
    .filter(Boolean);
}

function renderPracticeIntroMediaItems(intro) {
  const mediaItems = normalizePracticeIntroMedia(intro);
  if (!mediaItems.length) return "";
  return mediaItems.map(item => {
    const title = item.title || "";
    const src = item.src || "";
    if (item.mediaType === "audio") {
      return `
        <div class="practiceIntroMedia practiceIntroAudio">
          <audio
            controls
            preload="metadata"
            ${title ? `aria-label="${escapeHtml(title)}"` : ""}
          >
            <source src="${escapeHtml(src)}" type="${escapeHtml(item.mime)}">
            Your browser does not support embedded audio.
          </audio>
          ${title ? `<div class="practiceIntroVideoCaption">${escapeHtml(title)}</div>` : ""}
        </div>
      `;
    }
    return `
      <div class="practiceIntroMedia practiceIntroVideo">
        <video
          controls
          playsinline
          preload="metadata"
          ${title ? `aria-label="${escapeHtml(title)}"` : ""}
        >
          <source src="${escapeHtml(src)}" type="${escapeHtml(item.mime)}">
          Your browser does not support embedded video.
        </video>
        ${title ? `<div class="practiceIntroVideoCaption">${escapeHtml(title)}</div>` : ""}
      </div>
    `;
  }).join("");
}

function renderPracticeIntroVideo(intro) {
  const mediaHtml = renderPracticeIntroMediaItems(intro);
  if (!mediaHtml) return "";
  return `
    <div class="practiceIntroVideoStack">
      ${mediaHtml}
    </div>
  `;
}

function normalizePracticeIntroDownloads(intro) {
  const source = Array.isArray(intro?.downloads) ? intro.downloads : [];
  return source
    .map(item => {
      const href = typeof item === "string" ? item : item?.href;
      if (!href) return null;
      return {
        href,
        title: typeof item === "object" ? item.title || "Download" : "Download",
        detail: typeof item === "object" ? item.detail || "" : ""
      };
    })
    .filter(Boolean);
}

function renderPracticeIntroDownloads(intro) {
  const downloads = normalizePracticeIntroDownloads(intro);
  if (!downloads.length) return "";
  return `
    <div class="practiceIntroDownloads">
      ${downloads.map(item => `
        <a class="practiceIntroDownloadLink" href="${escapeHtml(item.href)}" download>
          <span>${escapeHtml(item.title)}</span>
          ${item.detail ? `<small>${escapeHtml(item.detail)}</small>` : ""}
        </a>
      `).join("")}
    </div>
  `;
}

function renderPracticeIntroReview(verbs, selectedKeys) {
  const rows = buildPracticeRows(verbs, selectedKeys);
  if (!rows.length) return "";
  const expectedByVerb = new Map(verbs.map(verb => [verb._key, getExpectedMap(verb) || {}]));
  const regularByVerb = new Map(verbs.map(verb => [verb._key, buildRegularComparisonMap(verb)]));
  return `
    <details class="practiceIntroReview">
      <summary>Review this week's forms</summary>
      <div
        class="practiceIntroReviewGrid"
        style="--practice-intro-review-count: ${Math.max(1, verbs.length)};"
      >
        ${verbs.map(verb => {
          const expectedMap = expectedByVerb.get(verb._key) || {};
          return `
            <div class="practiceIntroReviewVerb">
              <div class="practiceIntroReviewTitle">
                <span>${escapeHtml(verb.infinitive)}</span>
                <span class="pill">#${getDisplayVerbNumber(verb)}</span>
              </div>
              <div class="practiceIntroReviewRows">
                ${rows.map(row => {
                  if (row.type === "section") {
                    return `<div class="practiceIntroReviewSection">${row.label}</div>`;
                  }
                  const expected = cleanText(expectedMap[row.cellKey] || "");
                  const regular = regularByVerb.get(verb._key)?.byCell?.[row.cellKey]?.regular || "";
                  return `
                    <div class="practiceIntroReviewRow">
                      <div class="practiceIntroReviewLabel">${escapeHtml(row.label)}</div>
                      <div class="practiceIntroReviewValue">${expected ? renderCellText(expected, regular) : "-"}</div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </details>
  `;
}

function renderPracticeIntro(verbKey, selectedKeys, verbKeys = null, options = {}) {
  const keys = practiceSelectionKeys(selectedKeys);
  const resolvedVerbKeys = Array.isArray(verbKeys) && verbKeys.length ? verbKeys : [verbKey];
  const verbs = resolvedVerbKeys.map(findVerbByKey).filter(Boolean);
  if (!verbs.length || verbs.some(verb => !hasPracticeAnswerKey(verb))) return;
  if (!verbs.some(verb => getPracticeCellKeys(verb, keys).length)) {
    alert("Select at least one form to practice.");
    return;
  }

  PRACTICE_STATE.selectedKeys = keys;
  PRACTICE_STATE.verbKey = verbs[0]._key;
  PRACTICE_STATE.verbKeys = verbs.map(verb => verb._key);

  const challenge = getPracticeChallengeForVerbs(verbs, keys);
  const intro = challenge?.intro || {
    lead: `You are about to practise ${verbs.map(verb => verb.infinitive).join(", ")}. Before you begin, look for the verb family, any visible irregular patterns, and the tense endings you have selected.`,
    watch: [
      "Use the infinitive ending to decide which regular pattern is the starting point.",
      "If a form is irregular, focus on the exact part that changes rather than relearning the whole verb.",
      "Keep accents and reflexive pronouns in mind; small details often decide the score."
    ]
  };
  const title = challenge ? `${getPracticeChallengeLabel(challenge)} intro` : "Conjugation practice intro";
  const meta = verbs.map(verb => `${verb.infinitive} #${getDisplayVerbNumber(verb)}`).join(" / ");
  const watchItems = (intro.watch || [])
    .map(item => `<li>${escapeHtml(item)}</li>`)
    .join("");
  const continueToSetup = options.next === "setup";
  const actionAttr = continueToSetup ? "data-practice-intro-setup" : "data-practice-begin";
  const actionLabel = continueToSetup ? "Continue to setup" : "Begin test";
  const body = `
    <div class="practicePanel practiceIntroPanel">
      ${challenge?.focus ? `<div class="practiceIntroFocus">${escapeHtml(challenge.focus)}</div>` : ""}
      ${renderPracticeIntroVideo(intro)}
      ${renderPracticeIntroDownloads(intro)}
      ${renderPracticeIntroReview(verbs, keys)}
      <div class="practiceIntroLead">${escapeHtml(intro.lead || "")}</div>
      ${watchItems ? `
        <div class="practiceSectionTitle">Before you start</div>
        <ul class="practiceIntroList">${watchItems}</ul>
      ` : ""}
      ${renderPracticeIntroTenseHelp(keys)}
      <div class="practiceIntroTenses">Selected forms: ${escapeHtml(formatPracticeIntroTenses(keys))}</div>
    </div>
    <div class="practiceActions">
      <button type="button" class="practiceActionBtn" ${actionAttr}>${escapeHtml(actionLabel)}</button>
    </div>
  `;
  showPracticeModal(title, meta, body);
}

function renderLeaderboardSetup(verbKey = CURRENT_VERB_KEY) {
  const verb = findVerbByKey(verbKey);
  if (!verb) return;
  if (!hasPracticeAnswerKey(verb)) {
    alert("No answer key is available for this verb yet.");
    return;
  }
  PRACTICE_STATE.verbKey = verb._key;
  const body = `
    ${renderPracticeExtraVerbControls(verb)}
    <div class="practicePanel">
      <div class="practiceSectionTitle">Tenses</div>
      <div class="practiceOptionsGrid">${renderPracticeTenseOptions(PRACTICE_STATE.selectedKeys)}</div>
    </div>
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-practice-setup>Conjugation practice</button>
      <button type="button" class="practiceActionBtn" data-leaderboard-view>View leaderboard</button>
    </div>
  `;
  showPracticeModal("Leaderboard", `${verb.infinitive} #${getDisplayVerbNumber(verb)}`, body);
}

function practiceVerbsSupportOnlineScoring(verbs) {
  return verbs.every(verb => /^core:\d+$/.test(verb?._key || ""));
}

function isCurrentPracticeLeaderboardRequest(verbKeys, selectedKeys) {
  return (
    (PRACTICE_STATE.verbKeys || []).join(",") === verbKeys.join(",") &&
    practiceSelectionKeys(PRACTICE_STATE.selectedKeys).join(",") === practiceSelectionKeys(selectedKeys).join(",")
  );
}

function renderPracticeLeaderboardBrowserView() {
  const verbs = getPracticeVerbs();
  if (!verbs.length) return;
  const title = verbs.length === 1 ? "Leaderboard" : `${verbs.length} verb leaderboard`;
  const meta = verbs.map(verb => `${verb.infinitive} #${getDisplayVerbNumber(verb)}`).join(" / ");
  const body = `
    ${renderPracticeLeaderboardBrowserPanel()}
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-leaderboard-setup>Change setup</button>
      <button type="button" class="practiceSecondaryBtn" data-leaderboard-refresh>Refresh</button>
      <button type="button" class="practiceActionBtn" data-leaderboard-start-practice>Practice this set</button>
    </div>
  `;
  showPracticeModal(title, meta, body);
}

async function loadPracticeLeaderboardOnline(verbKeys, selectedKeys) {
  try {
    const params = new URLSearchParams({
      verbKeys: verbKeys.join(","),
      selectedKeys: selectedKeys.join(",")
    });
    const data = await window.IVC_API.get(`/api/practice-scores?${params.toString()}`);
    if (!isCurrentPracticeLeaderboardRequest(verbKeys, selectedKeys)) return;
    if (data.configured === false) {
      PRACTICE_STATE.leaderboardStatus = "unavailable";
      PRACTICE_STATE.leaderboardMessage = data.message || "Online scores need storage setup.";
      PRACTICE_STATE.leaderboardData = null;
    } else {
      PRACTICE_STATE.leaderboardStatus = "saved";
      PRACTICE_STATE.leaderboardMessage = "";
      PRACTICE_STATE.leaderboardData = data.leaderboard || null;
    }
  } catch {
    if (!isCurrentPracticeLeaderboardRequest(verbKeys, selectedKeys)) return;
    PRACTICE_STATE.leaderboardStatus = "error";
    PRACTICE_STATE.leaderboardMessage = "Leaderboard could not be reached.";
    PRACTICE_STATE.leaderboardData = null;
  }
  renderPracticeLeaderboardBrowserView();
}

function viewPracticeLeaderboard(verbKey, selectedKeys, verbKeys = null) {
  const keys = practiceSelectionKeys(selectedKeys);
  if (!keys.length) {
    alert("Select at least one form for the leaderboard.");
    return;
  }
  const resolvedKeys = verbKeys?.length ? verbKeys : [verbKey];
  const verbs = resolvedKeys.map(findVerbByKey).filter(Boolean);
  if (!verbs.length) return;
  PRACTICE_STATE.selectedKeys = keys;
  PRACTICE_STATE.verbKey = verbs[0]._key;
  PRACTICE_STATE.verbKeys = verbs.map(verb => verb._key);
  PRACTICE_STATE.leaderboardMessage = "";
  PRACTICE_STATE.leaderboardData = null;

  if (!practiceVerbsSupportOnlineScoring(verbs)) {
    PRACTICE_STATE.leaderboardStatus = "unavailable";
    PRACTICE_STATE.leaderboardMessage = "Online leaderboards currently support core 501 verbs only.";
    renderPracticeLeaderboardBrowserView();
    return;
  }

  PRACTICE_STATE.leaderboardStatus = "loading";
  renderPracticeLeaderboardBrowserView();
  loadPracticeLeaderboardOnline(PRACTICE_STATE.verbKeys, keys);
}

function sortedLeaderboardSelectedKeys(keys) {
  const selected = new Set(practiceSelectionKeys(keys, { allowEmpty: true }));
  return LEADERBOARD_TENSE_DISPLAY_ORDER.filter(key => selected.has(key));
}

function formatLeaderboardTenses(keys) {
  const ordered = sortedLeaderboardSelectedKeys(keys);
  if (!ordered.length) return "All tenses";
  return ordered.map(key => LEADERBOARD_TENSE_SHORT_LABELS[key] || key).join(", ");
}

function formatLeaderboardScore(value) {
  const n = Number(value) || 0;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function formatLeaderboardVerbLabels(entry) {
  const labels = Array.isArray(entry?.verbLabels) && entry.verbLabels.length
    ? entry.verbLabels
    : (entry?.verbKeys || []).map(key => {
      const verb = findVerbByKey(key);
      return verb ? {
        infinitive: verb.infinitive,
        displayNumber: getDisplayVerbNumber(verb)
      } : { infinitive: key, displayNumber: "" };
    });
  return labels
    .map(label => {
      const number = label.displayNumber ? ` #${label.displayNumber}` : "";
      return `${label.infinitive || ""}${number}`;
    })
    .filter(Boolean)
    .join(" / ") || "Unknown verbs";
}

function combinedLeaderboardFilterSummary(filters = PRACTICE_STATE.combinedLeaderboardFilters) {
  const parts = [];
  const playerName = sanitizePracticePlayerName(filters.playerName || "");
  if (playerName) parts.push(`Player: ${playerName}`);
  if (filters.challengeWeek) {
    if (filters.challengeWeek === "any") {
      parts.push("Challenge: any week");
    } else {
      const challenge = getPracticeChallengeByWeek(filters.challengeWeek);
      if (challenge) parts.push(`Challenge: ${getPracticeChallengeLabel(challenge)}`);
    }
  }
  if (filters.verbSetEnabled && filters.verbKeys?.length) {
    const verbs = filters.verbKeys
      .map(findVerbByKey)
      .filter(Boolean)
      .map(verb => `${verb.infinitive} #${getDisplayVerbNumber(verb)}`)
      .join(" / ");
    if (verbs) parts.push(`Verbs: ${verbs}`);
  }
  if (filters.tenseSetEnabled && filters.selectedKeys?.length) {
    parts.push(`Tenses: ${formatLeaderboardTenses(filters.selectedKeys)}`);
  }
  return parts.length ? parts.join("  |  ") : "All attempts";
}

function effectiveCombinedLeaderboardFilters(source = PRACTICE_STATE.combinedLeaderboardFilters) {
  return {
    verbSetEnabled: !!source.verbSetEnabled,
    tenseSetEnabled: !!source.tenseSetEnabled,
    challengeWeek: source.challengeWeek || "",
    playerName: sanitizePracticePlayerName(source.playerName || ""),
    verbKeys: source.verbSetEnabled ? [...(source.verbKeys || [])] : [],
    selectedKeys: source.tenseSetEnabled ? practiceSelectionKeys(source.selectedKeys || [], { allowEmpty: true }) : []
  };
}

function combinedLeaderboardRequestKey(filters) {
  const effective = effectiveCombinedLeaderboardFilters(filters);
  return JSON.stringify({
    playerName: effective.playerName,
    challengeWeek: effective.challengeWeek,
    verbKeys: [...effective.verbKeys].sort(),
    selectedKeys: effective.selectedKeys
  });
}

function renderCombinedLeaderboardTable(leaderboard) {
  const entries = [...(leaderboard?.entries || [])].sort((a, b) => {
    const weightedDiff = (Number(b.weightedPoints) || 0) - (Number(a.weightedPoints) || 0);
    if (weightedDiff) return weightedDiff;
    const rawDiff = (Number(b.points) || 0) - (Number(a.points) || 0);
    if (rawDiff) return rawDiff;
    const percentDiff = (Number(b.weightedPercent) || 0) - (Number(a.weightedPercent) || 0);
    if (percentDiff) return percentDiff;
    const durationDiff = (Number(a.durationMs) || 0) - (Number(b.durationMs) || 0);
    if (durationDiff) return durationDiff;
    return (Number(a.rank) || 0) - (Number(b.rank) || 0);
  });
  if (!entries.length) {
    return `<div class="practiceEmptyState">No scores match those filters yet.</div>`;
  }
  const rows = entries.map((entry, idx) => {
    const challenge = getPracticeChallengeForEntry(entry);
    const actionLabel = challenge ? (challenge.label || getPracticeChallengeLabel(challenge)) : "Conjugation practice";
    const actionTitle = challenge?.focus || "Practice this conjugation set";
    return `
    <tr>
      <td>${entry.rank || idx + 1}</td>
      <td>${escapeHtml(entry.playerName || "")}</td>
      <td class="practiceSummaryScore practiceWeightedScoreCell">
        ${formatLeaderboardScore(entry.weightedPoints)}
        <span> / ${formatLeaderboardScore(entry.weightedTotal)}</span>
        <div class="practiceLeaderboardSub">${entry.weightedPercent || 0}% weighted${entry.weightedEstimated ? " estimate" : ""}</div>
      </td>
      <td class="practiceRawScoreCell">
        ${entry.points || 0}/${entry.total || 0}
        <div class="practiceLeaderboardSub">${entry.percent || 0}% raw</div>
      </td>
      <td class="practiceLeaderboardCombo">${escapeHtml(formatLeaderboardVerbLabels(entry))}</td>
      <td class="practiceLeaderboardTenses">${escapeHtml(formatLeaderboardTenses(entry.selectedKeys))}</td>
      <td>${formatPracticeDuration(entry.durationMs || 0)}</td>
      <td>
        <button
          type="button"
          class="practiceMiniBtn"
          data-combined-leaderboard-try="${escapeHtml(entry.attemptId || String(idx))}"
          title="${escapeHtml(actionTitle)}"
        >${escapeHtml(actionLabel)}</button>
      </td>
    </tr>
    `;
  }).join("");
  return `
    <div class="practiceLeaderboardTableWrap">
      <table class="practiceSummaryTable practiceLeaderboardTable practiceLeaderboardTable--combined">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>Weighted score</th>
            <th>Raw score</th>
            <th>Verbs</th>
            <th>Tenses</th>
            <th>Time</th>
            <th>Challenge</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function renderCombinedLeaderboardPanel() {
  const status = PRACTICE_STATE.combinedLeaderboardStatus || "idle";
  const leaderboard = PRACTICE_STATE.combinedLeaderboardData;
  const message = PRACTICE_STATE.combinedLeaderboardMessage || "";
  const count = Number(leaderboard?.totalAttempts) || 0;
  let content = "";

  if (status === "loading") {
    content = `<div class="practiceEmptyState">Loading combined leaderboard...</div>`;
  } else if (status === "saved" && leaderboard) {
    content = `
      <div class="practiceLeaderboardRank">
        ${escapeHtml(pluralizePracticeAttempt(count))}
        <span>${escapeHtml(combinedLeaderboardFilterSummary())}</span>
      </div>
      ${renderCombinedLeaderboardTable(leaderboard)}
    `;
  } else if (status === "unavailable") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Online scores need storage setup.")}</div>`;
  } else if (status === "error") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Combined leaderboard could not be loaded.")}</div>`;
  } else {
    content = `<div class="practiceEmptyState">Loading combined leaderboard...</div>`;
  }

  return `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Combined leaderboard</div>
      ${content}
    </div>
  `;
}

function renderCombinedLeaderboardView() {
  const body = `
    ${renderCombinedLeaderboardPanel()}
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-combined-leaderboard-filters>Filters</button>
      <button type="button" class="practiceSecondaryBtn" data-combined-leaderboard-refresh>Refresh</button>
      <button type="button" class="practiceActionBtn" data-practice-setup>Conjugation practice</button>
    </div>
  `;
  showPracticeModal("Combined leaderboard", combinedLeaderboardFilterSummary(), body);
}

async function loadCombinedLeaderboardOnline(filters) {
  const requestKey = combinedLeaderboardRequestKey(filters);
  PRACTICE_STATE.combinedLeaderboardRequestKey = requestKey;
  try {
    const effective = effectiveCombinedLeaderboardFilters(filters);
    const params = new URLSearchParams({ scope: "combined" });
    if (effective.playerName) params.set("playerName", effective.playerName);
    if (effective.challengeWeek) params.set("challengeWeek", effective.challengeWeek);
    if (effective.verbKeys.length) params.set("verbKeys", effective.verbKeys.join(","));
    if (effective.selectedKeys.length) params.set("selectedKeys", effective.selectedKeys.join(","));
    const data = await window.IVC_API.get(`/api/practice-scores?${params.toString()}`);
    if (PRACTICE_STATE.combinedLeaderboardRequestKey !== requestKey) return;
    if (data.configured === false) {
      PRACTICE_STATE.combinedLeaderboardStatus = "unavailable";
      PRACTICE_STATE.combinedLeaderboardMessage = data.message || "Online scores need storage setup.";
      PRACTICE_STATE.combinedLeaderboardData = null;
    } else {
      PRACTICE_STATE.combinedLeaderboardStatus = "saved";
      PRACTICE_STATE.combinedLeaderboardMessage = "";
      PRACTICE_STATE.combinedLeaderboardData = data.leaderboard || null;
    }
  } catch {
    if (PRACTICE_STATE.combinedLeaderboardRequestKey !== requestKey) return;
    PRACTICE_STATE.combinedLeaderboardStatus = "error";
    PRACTICE_STATE.combinedLeaderboardMessage = "Combined leaderboard could not be reached.";
    PRACTICE_STATE.combinedLeaderboardData = null;
  }
  renderCombinedLeaderboardView();
}

function viewCombinedLeaderboard(filters = PRACTICE_STATE.combinedLeaderboardFilters) {
  const effective = effectiveCombinedLeaderboardFilters(filters);
  PRACTICE_STATE.combinedLeaderboardFilters = {
    ...effective,
    challengeWeek: effective.challengeWeek,
    verbKeys: [...effective.verbKeys],
    selectedKeys: [...effective.selectedKeys]
  };
  PRACTICE_STATE.combinedLeaderboardStatus = "loading";
  PRACTICE_STATE.combinedLeaderboardMessage = "";
  PRACTICE_STATE.combinedLeaderboardData = null;
  renderCombinedLeaderboardView();
  loadCombinedLeaderboardOnline(PRACTICE_STATE.combinedLeaderboardFilters);
}

function setPracticeSlotsFromVerbKeys(verbKeys) {
  const verbs = (verbKeys || []).map(findVerbByKey).filter(Boolean);
  if (!verbs.length) return;
  PRACTICE_STATE.verbKey = verbs[0]._key;
  PRACTICE_STATE.setupBaseVerbKey = verbs[0]._key;
  PRACTICE_STATE.extraVerbSlots = [0, 1].map(idx => {
    const verb = verbs[idx + 1];
    return verb
      ? {
        enabled: true,
        query: verb.infinitive,
        pattern: inferPatternCategory(verb),
        tag: getVerbTags(verb).includes("essential55") ? "essential55" : "all"
      }
      : {
        enabled: false,
        query: "",
        pattern: "all",
        tag: "essential55"
      };
  });
}

function renderCombinedLeaderboardFilters() {
  const filters = PRACTICE_STATE.combinedLeaderboardFilters || {};
  if (filters.verbSetEnabled && filters.verbKeys?.length) {
    setPracticeSlotsFromVerbKeys(filters.verbKeys);
  }
  const verb = findVerbByKey(PRACTICE_STATE.verbKey || CURRENT_VERB_KEY);
  if (!verb) return;
  PRACTICE_STATE.verbKey = verb._key;
  ensurePracticeSetupSlots(verb);
  const playerName = sanitizePracticePlayerName(filters.playerName || "");
  const challengeWeek = filters.challengeWeek || "";
  const body = `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Player</div>
      <input
        class="practiceTextInput"
        type="text"
        data-combined-filter-player
        value="${escapeHtml(playerName)}"
        placeholder="Any player"
        maxlength="24"
        autocomplete="off"
        spellcheck="false"
      >
    </div>
    <div class="practicePanel">
      <div class="practiceSectionTitle">Challenge</div>
      <select class="practiceSelect" data-combined-filter-challenge>
        ${renderChallengeWeekFilterOptions(challengeWeek)}
      </select>
    </div>
    <div class="practicePanel">
      <label class="practiceSlotToggle practiceFilterToggle">
        <input type="checkbox" data-combined-filter-verbs ${filters.verbSetEnabled ? "checked" : ""}>
        <span>Filter by selected verb set</span>
      </label>
    </div>
    ${renderPracticeExtraVerbControls(verb)}
    <div class="practicePanel">
      <label class="practiceSlotToggle practiceFilterToggle">
        <input type="checkbox" data-combined-filter-tenses ${filters.tenseSetEnabled ? "checked" : ""}>
        <span>Filter by selected tenses</span>
      </label>
      <div class="practiceFilterTenses">
        <div class="practiceOptionsGrid">${renderPracticeTenseOptions(filters.selectedKeys?.length ? filters.selectedKeys : PRACTICE_STATE.selectedKeys)}</div>
      </div>
    </div>
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-combined-leaderboard-clear>Clear filters</button>
      <button type="button" class="practiceSecondaryBtn" data-combined-leaderboard-cancel>Back</button>
      <button type="button" class="practiceActionBtn" data-combined-leaderboard-apply>Apply filters</button>
    </div>
  `;
  showPracticeModal("Leaderboard filters", combinedLeaderboardFilterSummary(filters), body);
}

function renderChallengeWeekFilterOptions(value = "") {
  const options = [
    ["", "All attempts"],
    ["any", "Any Essential 55 week"]
  ];
  if (PRACTICE_CHALLENGE_PROGRAM?.WEEKS) {
    PRACTICE_CHALLENGE_PROGRAM.WEEKS.forEach(challenge => {
      options.push([String(challenge.week), getPracticeChallengeLabel(challenge)]);
    });
  }
  return options.map(([optionValue, label]) => (
    `<option value="${escapeHtml(optionValue)}" ${String(value) === optionValue ? "selected" : ""}>${escapeHtml(label)}</option>`
  )).join("");
}

function getCombinedLeaderboardFiltersFromModal() {
  const verbSetEnabled = !!document.querySelector("#practiceModal [data-combined-filter-verbs]")?.checked;
  const tenseSetEnabled = !!document.querySelector("#practiceModal [data-combined-filter-tenses]")?.checked;
  const playerName = sanitizePracticePlayerName(document.querySelector("#practiceModal [data-combined-filter-player]")?.value || "");
  const challengeWeek = document.querySelector("#practiceModal [data-combined-filter-challenge]")?.value || "";
  const selectedKeys = getPracticeSelectedKeysFromModal();
  const filters = {
    verbSetEnabled,
    tenseSetEnabled,
    challengeWeek,
    playerName,
    verbKeys: [],
    selectedKeys: tenseSetEnabled ? selectedKeys : []
  };
  if (tenseSetEnabled && !selectedKeys.length) {
    alert("Select at least one tense to use the tense filter.");
    return null;
  }
  if (verbSetEnabled) {
    const slots = getPracticeExtraSlotsFromModal();
    PRACTICE_STATE.extraVerbSlots = slots;
    const baseVerbKey = PRACTICE_STATE.verbKey || CURRENT_VERB_KEY;
    const verbKeys = resolvePracticeVerbKeysFromSlotConfigs(baseVerbKey, slots);
    if (!verbKeys) return null;
    filters.verbKeys = verbKeys;
  }
  return filters;
}

function clearCombinedLeaderboardFilters() {
  PRACTICE_STATE.combinedLeaderboardFilters = {
    verbSetEnabled: false,
    tenseSetEnabled: false,
    challengeWeek: "",
    playerName: "",
    verbKeys: [],
    selectedKeys: []
  };
  viewCombinedLeaderboard(PRACTICE_STATE.combinedLeaderboardFilters);
}

function startPracticeFromCombinedEntry(entry) {
  if (!entry?.verbKeys?.length || !entry?.selectedKeys?.length) return;
  const verbs = entry.verbKeys.map(findVerbByKey).filter(Boolean);
  if (!verbs.length) return;
  setPracticeSlotsFromVerbKeys(entry.verbKeys);
  PRACTICE_STATE.selectedKeys = practiceSelectionKeys(entry.selectedKeys);
  renderPracticeIntro(verbs[0]._key, PRACTICE_STATE.selectedKeys, entry.verbKeys);
}

function getPracticeCellKeys(verb, selectedKeys) {
  const selected = new Set(practiceSelectionKeys(selectedKeys));
  const keys = [];
  if (selected.has("gerund")) keys.push(gerundCellKey());
  if (selected.has("participle")) keys.push(participleCellKey());
  getOrderedTenseKeys(verb.simple).forEach(k => {
    const num = extractTenseNumber(k);
    if (!selected.has(String(num))) return;
    [0, 1, 2].forEach(i => {
      keys.push(tenseCellKey(num, "sg", i));
    });
    [0, 1, 2].forEach(i => {
      keys.push(tenseCellKey(num, "pl", i));
    });
  });
  getOrderedTenseKeys(verb.compound).forEach(k => {
    const num = extractTenseNumber(k);
    if (!selected.has(String(num))) return;
    [0, 1, 2].forEach(i => {
      keys.push(tenseCellKey(num, "sg", i));
    });
    [0, 1, 2].forEach(i => {
      keys.push(tenseCellKey(num, "pl", i));
    });
  });
  if (selected.has("imperative")) {
    keys.push(imperativeCellKey("tu"));
    keys.push(imperativeCellKey("usted"));
    keys.push(imperativeCellKey("nosotros"));
    keys.push(imperativeCellKey("vosotros"));
    keys.push(imperativeCellKey("ustedes"));
  }
  const expected = getExpectedMap(verb) || {};
  return keys.filter(cellKey => cleanText(expected[cellKey] || ""));
}

function practiceStatusClass(status) {
  if (status === "correct") return "practiceCorrect";
  if (status === "accent_warning") return "practiceWarn";
  if (status === "incorrect") return "practiceBad";
  if (status === "empty") return "practiceEmpty";
  return "";
}

function renderPracticeInput(verb, cellKey, expectedMap, tabIndex = null) {
  const submitted = !!PRACTICE_STATE.submitted;
  const inputKey = practiceInputKey(verb._key, cellKey);
  const status = PRACTICE_STATE.statusByCell?.[inputKey] || "";
  const value = PRACTICE_STATE.inputs?.[inputKey] || "";
  const expected = expectedMap[cellKey] || "";
  const statusClass = practiceStatusClass(status);
  const tabIndexAttr = !submitted && Number.isFinite(tabIndex) ? ` tabindex="${tabIndex}"` : "";
  const expectedHtml = submitted && status !== "correct"
    ? `<div class="practiceExpected">Expected: ${escapeHtml(expected)}</div>`
    : "";
  return `
    <div class="practiceInputWrap">
      <input
        class="practiceInput ${statusClass}"
        type="text"
        data-practice-input-key="${escapeHtml(inputKey)}"
        data-practice-verb-key="${escapeHtml(verb._key)}"
        data-practice-cell-key="${escapeHtml(cellKey)}"
        value="${escapeHtml(value)}"
        autocomplete="off"
        autocapitalize="none"
        autocorrect="off"
        spellcheck="false"
        ${tabIndexAttr}
        ${submitted ? "disabled" : ""}
      >
      ${expectedHtml}
    </div>
  `;
}

function syncPracticeInputValue(input, value = input?.value || "") {
  if (!input) return "";
  const normalized = normalizePracticeTypedValue(value);
  if (input.value !== normalized) {
    input.value = normalized;
    const caret = normalized.length;
    if (typeof input.setSelectionRange === "function") {
      input.setSelectionRange(caret, caret);
    }
  }
  if (input.dataset.practiceInputKey) {
    PRACTICE_STATE.inputs[input.dataset.practiceInputKey] = normalized;
  }
  return normalized;
}

function getOrderedPracticeInputs(modal) {
  return Array.from(modal.querySelectorAll(".practiceInput:not([disabled])"))
    .sort((a, b) => {
      const aTab = Number(a.getAttribute("tabindex")) || 0;
      const bTab = Number(b.getAttribute("tabindex")) || 0;
      if (aTab !== bTab) return aTab - bTab;
      return 0;
    });
}

function focusNextPracticeInput(modal, input, options = {}) {
  syncPracticeInputValue(input);
  const inputs = getOrderedPracticeInputs(modal);
  const idx = inputs.indexOf(input);
  const next = inputs[idx + 1];
  if (next) {
    focusInputAtEnd(next);
    return true;
  }
  if (options.submitAtEnd) {
    submitPracticeAttempt();
    return true;
  }
  modal.querySelector("[data-practice-submit]")?.focus();
  return false;
}

function isSecondTrailingSpace(e, input) {
  if (!input || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (!(e.key === " " || e.key === "Spacebar" || e.code === "Space")) return false;
  const value = input.value || "";
  const start = typeof input.selectionStart === "number" ? input.selectionStart : value.length;
  const end = typeof input.selectionEnd === "number" ? input.selectionEnd : start;
  if (start !== end || start !== value.length) return false;
  return /\s$/.test(value);
}

function hasDoubleTrailingSpace(input) {
  return /\s{2,}$/.test(input?.value || "");
}

function getPracticeSelectedTenseDescriptors(verbs, sourceName, selectedKeys) {
  const selected = new Set(practiceSelectionKeys(selectedKeys));
  const byNumber = new Map();
  verbs.forEach(verb => {
    getOrderedTenseKeys(verb[sourceName] || {}).forEach(key => {
      const num = extractTenseNumber(key);
      if (!selected.has(String(num)) || byNumber.has(num)) return;
      byNumber.set(num, { num, label: key.replace(/^\d+\s*/, "") });
    });
  });
  return Array.from(byNumber.values()).sort((a, b) => a.num - b.num);
}

function buildPracticeRows(verbs, selectedKeys) {
  const selected = new Set(practiceSelectionKeys(selectedKeys));
  const rows = [];
  const hasExpected = cellKey => verbs.some(verb => cleanText((getExpectedMap(verb) || {})[cellKey] || ""));

  if (selected.has("gerund") && hasExpected(gerundCellKey())) {
    rows.push({ type: "cell", label: "Gerund", cellKey: gerundCellKey() });
  }
  if (selected.has("participle") && hasExpected(participleCellKey())) {
    rows.push({ type: "cell", label: "Part.", cellKey: participleCellKey() });
  }

  ["simple", "compound"].forEach(sourceName => {
    getPracticeSelectedTenseDescriptors(verbs, sourceName, selectedKeys).forEach(tense => {
      rows.push({ type: "section", label: `${tense.num} &middot; ${escapeHtml(tense.label)}` });
      [0, 1, 2].forEach(i => {
        const cellKey = tenseCellKey(tense.num, "sg", i);
        if (hasExpected(cellKey)) rows.push({ type: "cell", label: PRONOUNS[`${i + 1}-sg`], cellKey });
      });
      [0, 1, 2].forEach(i => {
        const cellKey = tenseCellKey(tense.num, "pl", i);
        if (hasExpected(cellKey)) rows.push({ type: "cell", label: PRONOUNS[`${i + 1}-pl`], cellKey });
      });
    });
  });

  if (selected.has("imperative")) {
    const slots = ["tu", "usted", "nosotros", "vosotros", "ustedes"];
    const imperativeRows = slots
      .map(slot => ({ type: "cell", label: IMPERATIVE_META[slot].label, cellKey: imperativeCellKey(slot) }))
      .filter(row => hasExpected(row.cellKey));
    if (imperativeRows.length) {
      rows.push({ type: "section", label: "Imperative" });
      rows.push(...imperativeRows);
    }
  }

  return rows;
}

function buildPracticeTabIndexMap(verbs, rows, expectedByVerb) {
  const map = new Map();
  const cellRows = rows.filter(row => row.type === "cell");
  const tabOrder = PRACTICE_STATE.tabOrder === "row" ? "row" : "column";
  const orderedPairs = [];

  if (tabOrder === "row") {
    cellRows.forEach(row => {
      verbs.forEach(verb => orderedPairs.push({ verb, row }));
    });
  } else {
    verbs.forEach(verb => {
      cellRows.forEach(row => orderedPairs.push({ verb, row }));
    });
  }

  orderedPairs.forEach(({ verb, row }) => {
    const expectedMap = expectedByVerb.get(verb._key) || {};
    if (!cleanText(expectedMap[row.cellKey] || "")) return;
    map.set(practiceInputKey(verb._key, row.cellKey), map.size + 1);
  });

  return map;
}

function renderPracticeMatrix(verbs, selectedKeys) {
  const rows = buildPracticeRows(verbs, selectedKeys);
  const expectedByVerb = new Map(verbs.map(verb => [verb._key, getExpectedMap(verb) || {}]));
  const tabIndexByInput = buildPracticeTabIndexMap(verbs, rows, expectedByVerb);
  if (!rows.length) return `<div class="practiceEmptyState">No forms selected.</div>`;
  return `
    <div class="practiceMatrix" style="--practice-verb-count: ${verbs.length};">
      <div class="practiceMatrixCorner"></div>
      ${verbs.map(verb => `
        <div class="practiceMatrixVerb">
          <div>${escapeHtml(verb.infinitive)}</div>
          <span class="pill">#${getDisplayVerbNumber(verb)}</span>
        </div>
      `).join("")}
      ${rows.map(row => {
        if (row.type === "section") {
          return `<div class="practiceMatrixSection">${row.label}</div>`;
        }
        return `
          <div class="practiceMatrixLabel">${escapeHtml(row.label)}</div>
          ${verbs.map(verb => {
            const expectedMap = expectedByVerb.get(verb._key) || {};
            return `
              <div class="practiceMatrixCell">
                ${cleanText(expectedMap[row.cellKey] || "")
                  ? renderPracticeInput(
                      verb,
                      row.cellKey,
                      expectedMap,
                      tabIndexByInput.get(practiceInputKey(verb._key, row.cellKey))
                    )
                  : `<div class="practiceUnavailable">-</div>`}
              </div>
            `;
          }).join("")}
        `;
      }).join("")}
    </div>
  `;
}

function summarizePracticeInputs(verbs, selectedKeys, inputs) {
  const statusByCell = {};
  const summary = { correct: 0, accent_warning: 0, incorrect: 0, empty: 0, total: 0, points: 0, percent: 0 };
  const perVerb = [];

  verbs.forEach(verb => {
    const expected = getExpectedMap(verb) || {};
    const verbSummary = { correct: 0, accent_warning: 0, incorrect: 0, empty: 0, total: 0, points: 0, percent: 0 };
    getPracticeCellKeys(verb, selectedKeys).forEach(cellKey => {
      const inputKey = practiceInputKey(verb._key, cellKey);
      const status = compareUserToExpected(inputs[inputKey] || "", expected[cellKey] || "");
      statusByCell[inputKey] = status;
      summary[status] += 1;
      summary.total += 1;
      verbSummary[status] += 1;
      verbSummary.total += 1;
    });
    verbSummary.points = verbSummary.correct + verbSummary.accent_warning;
    verbSummary.percent = verbSummary.total ? Math.round((verbSummary.points / verbSummary.total) * 100) : 0;
    perVerb.push({
      verbKey: verb._key,
      infinitive: verb.infinitive,
      displayNumber: getDisplayVerbNumber(verb),
      pattern: inferPatternCategory(verb),
      summary: verbSummary
    });
  });

  summary.points = summary.correct + summary.accent_warning;
  summary.percent = summary.total ? Math.round((summary.points / summary.total) * 100) : 0;
  return { statusByCell, summary, perVerb };
}

function renderPracticeScorePills(summary) {
  if (!summary) return "";
  return `
    <div class="practiceScorePills">
      <div class="practiceScorePill practiceScorePill--good">${summary.points}/${summary.total} (${summary.percent}%)</div>
      <div class="practiceScorePill">${summary.correct} exact</div>
      <div class="practiceScorePill practiceScorePill--warn">${summary.accent_warning} accents</div>
      <div class="practiceScorePill practiceScorePill--bad">${summary.incorrect} wrong</div>
      <div class="practiceScorePill">${summary.empty} empty</div>
    </div>
  `;
}

function formatPracticeDuration(ms) {
  const totalSeconds = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (!minutes) return `${seconds}s`;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

function sortPracticeLeaderboardEntries(entries) {
  return [...(entries || [])].sort((a, b) => {
    const pointDiff = (Number(b.points) || 0) - (Number(a.points) || 0);
    if (pointDiff) return pointDiff;
    const percentDiff = (Number(b.percent) || 0) - (Number(a.percent) || 0);
    if (percentDiff) return percentDiff;
    const durationDiff = (Number(a.durationMs) || 0) - (Number(b.durationMs) || 0);
    if (durationDiff) return durationDiff;
    return (Number(a.rank) || 0) - (Number(b.rank) || 0);
  });
}

function pluralizePracticeAttempt(count) {
  return `${count} ${count === 1 ? "attempt" : "attempts"}`;
}

function renderPracticeLeaderboardTable(leaderboard, options = {}) {
  const entries = sortPracticeLeaderboardEntries(leaderboard?.entries);
  const totalAttempts = Number(leaderboard?.totalAttempts) || entries.length;
  const rankText = options.rankText || "";
  const duration = options.duration || "";
  const emptyText = options.emptyText || "No scores yet for this setup.";
  const rankHtml = (rankText || duration)
    ? `
      <div class="practiceLeaderboardRank">
        ${escapeHtml(rankText)}
        ${duration ? `<span>${escapeHtml(duration)}</span>` : ""}
      </div>
    `
    : "";
  if (!entries.length) {
    return `
      ${rankHtml}
      <div class="practiceEmptyState">${escapeHtml(emptyText)}</div>
    `;
  }
  const rows = entries.map(entry => `
    <tr class="${entry.isCurrentAttempt ? "practiceLeaderboardCurrent" : ""}">
      <td>${entry.rank || ""}</td>
      <td>${escapeHtml(entry.playerName || "")}</td>
      <td class="practiceSummaryScore">${entry.points || 0}/${entry.total || 0}</td>
      <td>${formatPracticeDuration(entry.durationMs || 0)}</td>
    </tr>
  `).join("");
  return `
    ${rankHtml || `<div class="practiceLeaderboardRank">${escapeHtml(pluralizePracticeAttempt(totalAttempts))}</div>`}
    <table class="practiceSummaryTable practiceLeaderboardTable">
      <thead>
        <tr><th>Rank</th><th>Player</th><th>Score</th><th>Time</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderPracticeLeaderboard() {
  if (!PRACTICE_STATE.submitted) return "";
  const status = PRACTICE_STATE.onlineScoreStatus || "idle";
  const leaderboard = PRACTICE_STATE.onlineLeaderboard;
  const message = PRACTICE_STATE.onlineScoreMessage || "";
  const duration = PRACTICE_STATE.durationMs ? formatPracticeDuration(PRACTICE_STATE.durationMs) : "";
  let content = "";

  if (status === "saving") {
    content = `<div class="practiceEmptyState">Saving online score...</div>`;
  } else if (status === "saved" && leaderboard) {
    content = renderPracticeLeaderboardTable(leaderboard, {
      rankText: leaderboard.rank ? `Rank ${leaderboard.rank} of ${leaderboard.totalAttempts || 0}` : "Score saved",
      duration
    });
  } else if (status === "unavailable") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Online scores need storage setup.")}</div>`;
  } else if (status === "error") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Online score could not be saved.")}</div>`;
  } else {
    content = `<div class="practiceEmptyState">Online score not submitted yet.</div>`;
  }

  return `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Online leaderboard</div>
      ${content}
    </div>
  `;
}

function renderPracticeLeaderboardBrowserPanel() {
  const status = PRACTICE_STATE.leaderboardStatus || "idle";
  const leaderboard = PRACTICE_STATE.leaderboardData;
  const message = PRACTICE_STATE.leaderboardMessage || "";
  let content = "";

  if (status === "loading") {
    content = `<div class="practiceEmptyState">Loading leaderboard...</div>`;
  } else if (status === "saved" && leaderboard) {
    const count = Number(leaderboard.totalAttempts) || 0;
    content = renderPracticeLeaderboardTable(leaderboard, {
      rankText: pluralizePracticeAttempt(count),
      emptyText: "No scores yet for this setup."
    });
  } else if (status === "unavailable") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Online scores need storage setup.")}</div>`;
  } else if (status === "error") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Leaderboard could not be loaded.")}</div>`;
  } else {
    content = `<div class="practiceEmptyState">Choose verbs and tenses to view a board.</div>`;
  }

  return `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Online leaderboard</div>
      ${content}
    </div>
  `;
}

const INFINITIVE_GAME_VERSION = "infinitive-game-v3";
const INFINITIVE_GAME_SET_COUNT = 5;
const INFINITIVE_GAME_FULL_SET_NUMBER = 0;
const INFINITIVE_GAME_LIVES = 3;
const INFINITIVE_GAME_LISTS = {
  essential55: {
    id: "essential55",
    label: "Essential 55",
    shortLabel: "55",
    description: "The core verbs from the Essential 55 course, including gustar."
  },
  core501: {
    id: "core501",
    label: "Full 501",
    shortLabel: "501",
    description: "The numbered 501 model verbs from the main app."
  }
};
const INFINITIVE_GAME_MEANING_FALLBACKS = {
  haber: "to have (auxiliary); there is / there are"
};
const INFINITIVE_GAME_PROMPT_OVERRIDES = {
  conocer: "to know / be familiar with a person, place, or thing",
  estar: "to be (state, condition, feeling, or location)",
  haber: "to have as an auxiliary; there is / there are",
  ir: "to go",
  irse: "to leave / go away",
  llevar: "to carry, wear, or take with you",
  mirar: "to look at / watch",
  oir: "to hear",
  parecer: "to seem / appear",
  saber: "to know a fact, information, or how to do something",
  salir: "to leave / go out / come out",
  ser: "to be (identity, origin, time, or essential quality)",
  tener: "to have / possess",
  tomar: "to take, drink, or have",
  traer: "to bring toward the speaker",
  venir: "to come",
  ver: "to see"
};
const INFINITIVE_GAME_CLUE_NOTES = {
  caer: "Think of falling or dropping.",
  caerse: "Reflexive: falling down or falling over.",
  conocer: "Use this for knowing a person, place, or being familiar with something.",
  estar: "Use this for states, feelings, conditions, and location.",
  haber: "This is the auxiliary/existence verb, as in hay and he hablado.",
  ir: "This is going somewhere.",
  irse: "This is leaving or going away.",
  llevar: "Often means to carry, wear, or take something with you.",
  parecer: "This is seeming or appearing to be.",
  saber: "Use this for knowing facts, information, or how to do something.",
  salir: "This is leaving, going out, or coming out.",
  ser: "Use this for identity, origin, time, and essential qualities.",
  tener: "This is having or possessing.",
  tomar: "This is taking something, drinking something, or having food/drink.",
  traer: "This is bringing something toward the speaker.",
  venir: "This is coming toward the speaker or destination.",
  ver: "This is seeing."
};

function normalizeInfinitiveGameToken(value) {
  return window.IVC_TEXT.normalizeAnswerToken(value);
}

function normalizeInfinitiveGameInputValue(value) {
  return cleanText(value || "").normalize("NFC").toLocaleLowerCase("es-ES");
}

function infinitiveGameListLabel(listId) {
  return INFINITIVE_GAME_LISTS[listId]?.label || INFINITIVE_GAME_LISTS.essential55.label;
}

function getInfinitiveGameListId(value) {
  return INFINITIVE_GAME_LISTS[value] ? value : "essential55";
}

function getInfinitiveGameSetNumber(value) {
  if (String(value) === "0" || String(value).toLowerCase() === "full") return INFINITIVE_GAME_FULL_SET_NUMBER;
  const n = Math.round(Number(value) || 1);
  return Math.max(1, Math.min(INFINITIVE_GAME_SET_COUNT, n));
}

function formatInfinitiveGameSetLabel(setNumber) {
  return getInfinitiveGameSetNumber(setNumber) === INFINITIVE_GAME_FULL_SET_NUMBER
    ? "Full list"
    : `Set ${getInfinitiveGameSetNumber(setNumber)}`;
}

function getInfinitiveGamePool(listId) {
  const id = getInfinitiveGameListId(listId);
  const pool = CORE_DATA
    .filter(verb => {
      if (!verb?.infinitive) return false;
      if (id === "essential55") return isEssential55Verb(verb);
      return verb._source === "core" && verb.source_tag !== "supplemental_essential55";
    })
    .sort((a, b) => {
      const nameDiff = normalize(a.infinitive).localeCompare(normalize(b.infinitive));
      if (nameDiff) return nameDiff;
      return (Number(a.id) || 0) - (Number(b.id) || 0);
    });

  const seen = new Set();
  return pool.filter(verb => {
    const key = cleanText(verb.infinitive || "").toLocaleLowerCase("es-ES");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function hashStringSeed(value) {
  let hash = 2166136261;
  String(value || "").split("").forEach(char => {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  });
  return hash >>> 0;
}

function seededRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle(items, seedText) {
  const out = [...items];
  const rand = seededRandom(hashStringSeed(seedText));
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function getInfinitiveGameSets(listId) {
  const id = getInfinitiveGameListId(listId);
  const shuffled = deterministicShuffle(getInfinitiveGamePool(id), `${INFINITIVE_GAME_VERSION}:${id}`);
  const baseSize = Math.floor(shuffled.length / INFINITIVE_GAME_SET_COUNT);
  const remainder = shuffled.length % INFINITIVE_GAME_SET_COUNT;
  const sets = [];
  let start = 0;
  for (let idx = 0; idx < INFINITIVE_GAME_SET_COUNT; idx += 1) {
    const size = baseSize + (idx < remainder ? 1 : 0);
    sets.push(shuffled.slice(start, start + size));
    start += size;
  }
  return sets;
}

function getInfinitiveGameSet(listId, setNumber) {
  if (getInfinitiveGameSetNumber(setNumber) === INFINITIVE_GAME_FULL_SET_NUMBER) {
    const id = getInfinitiveGameListId(listId);
    return deterministicShuffle(getInfinitiveGamePool(id), `${INFINITIVE_GAME_VERSION}:${id}`);
  }
  return getInfinitiveGameSets(listId)[getInfinitiveGameSetNumber(setNumber) - 1] || [];
}

function formatInfinitiveGameMeaning(verb) {
  const key = normalize(verb?.infinitive || "");
  if (INFINITIVE_GAME_PROMPT_OVERRIDES[key]) return INFINITIVE_GAME_PROMPT_OVERRIDES[key];
  const info = splitMeaningAndCaution(verb?.meaning_en || "");
  return cleanText(
    info.meaning ||
    verb?.meaning_en ||
    INFINITIVE_GAME_MEANING_FALLBACKS[key] ||
    ""
  );
}

function createInfinitiveGameAttemptId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `inf-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function defaultInfinitiveGameState(overrides = {}) {
  return {
    mode: "setup",
    listId: "essential55",
    setNumber: 1,
    playerName: PRACTICE_STATE.playerName || loadPracticePlayerName(),
    passcode: "",
    entries: [],
    currentIndex: 0,
    lives: INFINITIVE_GAME_LIVES,
    revealed: [],
    answers: [],
    correctCount: 0,
    wrongCount: 0,
    shapeRevealed: false,
    hintCount: 0,
    hintKeys: [],
    helpedVerbKeys: [],
    helpedVerbCount: 0,
    shapeRevealCount: 0,
    firstLetterCount: 0,
    clueCount: 0,
    clueText: "",
    leaderboardEligible: true,
    message: "",
    startedAtMs: 0,
    submittedAtMs: 0,
    durationMs: 0,
    completed: false,
    failed: false,
    attemptId: "",
    attemptToken: "",
    leaderboardStatus: "idle",
    leaderboardMessage: "",
    leaderboardData: null,
    ...overrides
  };
}

function getInfinitiveGameState() {
  if (!PRACTICE_STATE.infinitiveGame) {
    PRACTICE_STATE.infinitiveGame = defaultInfinitiveGameState();
  }
  return PRACTICE_STATE.infinitiveGame;
}

function renderInfinitiveGameListOptions(selectedListId) {
  return Object.values(INFINITIVE_GAME_LISTS).map(list => {
    const sets = getInfinitiveGameSets(list.id);
    const total = sets.reduce((sum, set) => sum + set.length, 0);
    return `
      <label class="practiceOption infinitiveGameChoice">
        <input
          type="radio"
          name="infinitiveGameList"
          data-infinitive-game-list="${escapeHtml(list.id)}"
          ${selectedListId === list.id ? "checked" : ""}
        >
        <span>
          <strong>${escapeHtml(list.label)}</strong>
          <small>${total} verbs split into ${INFINITIVE_GAME_SET_COUNT} sets</small>
        </span>
      </label>
    `;
  }).join("");
}

function renderInfinitiveGameSetOptions(listId, selectedSetNumber) {
  const sets = getInfinitiveGameSets(listId);
  const setOptions = sets.map((set, idx) => {
    const number = idx + 1;
    const examples = set.slice(0, 3).map(verb => verb.infinitive).join(", ");
    return `
      <label class="practiceOption infinitiveGameSetOption">
        <input
          type="radio"
          name="infinitiveGameSet"
          data-infinitive-game-set="${number}"
          ${selectedSetNumber === number ? "checked" : ""}
        >
        <span>
          <strong>Set ${number}</strong>
          <small>${set.length} verbs${examples ? `, e.g. ${escapeHtml(examples)}` : ""}</small>
        </span>
      </label>
    `;
  });
  const fullSet = getInfinitiveGameSet(listId, INFINITIVE_GAME_FULL_SET_NUMBER);
  setOptions.push(`
    <label class="practiceOption infinitiveGameSetOption infinitiveGameSetOption--full">
      <input
        type="radio"
        name="infinitiveGameSet"
        data-infinitive-game-set="${INFINITIVE_GAME_FULL_SET_NUMBER}"
        ${selectedSetNumber === INFINITIVE_GAME_FULL_SET_NUMBER ? "checked" : ""}
      >
      <span>
        <strong>Full list</strong>
        <small>${fullSet.length} verbs${listId === "core501" ? " - marathon run" : ""}</small>
      </span>
    </label>
  `);
  return setOptions.join("");
}

function getInfinitiveGameSetupFromModal() {
  const listId = getInfinitiveGameListId(
    document.querySelector("#practiceModal input[data-infinitive-game-list]:checked")?.dataset.infinitiveGameList
  );
  const setNumber = getInfinitiveGameSetNumber(
    document.querySelector("#practiceModal input[data-infinitive-game-set]:checked")?.dataset.infinitiveGameSet
  );
  return { listId, setNumber };
}

function renderInfinitiveGameSetup(options = {}) {
  const current = getInfinitiveGameState();
  const listId = getInfinitiveGameListId(options.listId || current.listId);
  const setNumber = getInfinitiveGameSetNumber(options.setNumber ?? current.setNumber);
  const playerName = sanitizePracticePlayerName(options.playerName || current.playerName || PRACTICE_STATE.playerName);
  const passcode = sanitizeFlashcardPasscode(options.passcode || current.passcode || getFlashcardAccountFor(playerName)?.passcode || loadFlashcardPasscode(playerName));
  PRACTICE_STATE.infinitiveGame = defaultInfinitiveGameState({
    mode: "setup",
    listId,
    setNumber,
    playerName,
    passcode
  });
  const selectedSet = getInfinitiveGameSet(listId, setNumber);
  const setLabel = formatInfinitiveGameSetLabel(setNumber);
  const fullWarning = setNumber === INFINITIVE_GAME_FULL_SET_NUMBER
    ? `<div class="infinitiveGameWarning">${listId === "core501" ? "Full 501 is a long endurance challenge. Scores are kept on a separate full-list board." : "Full Essential 55 scores are kept separately from the smaller sets."}</div>`
    : "";
  const body = `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Player</div>
      ${renderPracticePlayerControls(playerName)}
      ${renderFlashcardAccountControls(playerName, passcode)}
    </div>
    <div class="practiceActions practiceActions--primary">
      <button type="button" class="practiceActionBtn" data-infinitive-game-start>Start recall</button>
    </div>
    <details class="practiceAdvancedDetails" open>
      <summary>Recall setup</summary>
      <div class="practiceAdvancedBody">
        <div class="practicePanel">
          <div class="practiceSectionTitle">Verb list</div>
          <div class="practiceOptionsGrid practiceOptionsGrid--two">${renderInfinitiveGameListOptions(listId)}</div>
        </div>
        <div class="practicePanel">
          <div class="practiceSectionTitle">Set</div>
          <div class="practiceOptionsGrid">${renderInfinitiveGameSetOptions(listId, setNumber)}</div>
        </div>
        <div class="practiceTypingHint">
          You will see the English meaning and type the Spanish infinitive. You get three tries per verb, then the recall round moves on. The answer shape starts hidden; using reveals or clues is tracked on the leaderboard.
        </div>
        ${fullWarning}
      </div>
    </details>
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-infinitive-game-leaderboard>Leaderboard</button>
      <button type="button" class="practiceSecondaryBtn" data-practice-setup>Conjugation practice</button>
    </div>
  `;
  showPracticeModal(
    "Infinitive recall setup",
    `${infinitiveGameListLabel(listId)} - ${setLabel} - ${selectedSet.length} verbs`,
    body
  );
}

function buildInfinitiveGameEntries(listId, setNumber) {
  return getInfinitiveGameSet(listId, setNumber).map(verb => ({
    verbKey: verb._key,
    infinitive: cleanText(verb.infinitive || ""),
    normalizedAnswer: normalizeInfinitiveGameToken(verb.infinitive || ""),
    meaning: formatInfinitiveGameMeaning(verb),
    displayNumber: getDisplayVerbNumber(verb)
  }));
}

function startInfinitiveGame(listId, setNumber, playerName, passcode = "", attempt = {}) {
  if (!playerName) {
    alert("Enter a player name for online scoring.");
    return;
  }
  const cleanPasscode = sanitizeFlashcardPasscode(passcode || getFlashcardAccountFor(playerName)?.passcode || loadFlashcardPasscode(playerName));
  const credentials = learnerCredentials(playerName, cleanPasscode);
  if (!credentials.sessionToken && cleanPasscode.length < 4) {
    alert("Enter a passcode of at least 4 characters before starting.");
    return;
  }
  PRACTICE_STATE.playerName = savePracticePlayerName(playerName);
  const entries = buildInfinitiveGameEntries(listId, setNumber);
  if (!entries.length) {
    alert("No verbs are available for that game setup.");
    return;
  }
  PRACTICE_STATE.infinitiveGame = defaultInfinitiveGameState({
    mode: "run",
    listId,
    setNumber,
    playerName,
    passcode: cleanPasscode,
    entries,
    startedAtMs: Date.parse(attempt.startedAt || "") || Date.now(),
    attemptId: attempt.attemptId || createInfinitiveGameAttemptId(),
    attemptToken: attempt.token || ""
  });
  renderInfinitiveGameRun();
}

async function startInfinitiveGameFromSetup() {
  const hasPlayerControls = !!document.querySelector("#practiceModal input[data-practice-player-preset]");
  const playerName = hasPlayerControls
    ? getPracticePlayerNameFromModal()
    : sanitizePracticePlayerName(getInfinitiveGameState().playerName || PRACTICE_STATE.playerName);
  const passcode = getFlashcardPasscodeFromModal() ||
    sanitizeFlashcardPasscode(getInfinitiveGameState().passcode || getFlashcardAccountFor(playerName)?.passcode || loadFlashcardPasscode(playerName));
  const hasSetupControls = !!document.querySelector("#practiceModal input[data-infinitive-game-list]");
  const setup = hasSetupControls
    ? getInfinitiveGameSetupFromModal()
    : getInfinitiveGameState();
  const signedIn = await authenticateLearnerAccountOnline({ playerName, passcode });
  if (!signedIn) return;
  try {
    const data = await window.IVC_API.post("/api/infinitive-game-scores", {
      action: "start",
      ...learnerCredentials(playerName, passcode),
      listId: setup.listId,
      setNumber: setup.setNumber
    });
    captureLearnerSession(playerName, data.account);
    startInfinitiveGame(setup.listId, setup.setNumber, playerName, passcode, data.attempt || {});
  } catch (err) {
    alert(err?.message || "The online attempt could not be started.");
  }
}

function currentInfinitiveGameEntry(game = getInfinitiveGameState()) {
  return game.entries?.[game.currentIndex] || null;
}

function markInfinitiveGameHintUsed(game, type) {
  const key = `${type}:${Number(game.currentIndex) || 0}`;
  if (!Array.isArray(game.hintKeys)) game.hintKeys = [];
  if (game.hintKeys.includes(key)) return false;
  game.hintKeys.push(key);
  game.hintCount = Math.max(0, Number(game.hintCount) || 0) + 1;
  if (!Array.isArray(game.helpedVerbKeys)) game.helpedVerbKeys = [];
  const verbHelpKey = String(Number(game.currentIndex) || 0);
  if (!game.helpedVerbKeys.includes(verbHelpKey)) {
    game.helpedVerbKeys.push(verbHelpKey);
    game.helpedVerbCount = Math.max(0, Number(game.helpedVerbCount) || 0) + 1;
  }
  if (type === "shape") game.shapeRevealCount = Math.max(0, Number(game.shapeRevealCount) || 0) + 1;
  if (type === "first-letter") game.firstLetterCount = Math.max(0, Number(game.firstLetterCount) || 0) + 1;
  if (type === "clue") game.clueCount = Math.max(0, Number(game.clueCount) || 0) + 1;
  return true;
}

function revealInfinitiveGameShape() {
  const game = getInfinitiveGameState();
  if (!game.shapeRevealed) {
    game.shapeRevealed = true;
    markInfinitiveGameHintUsed(game, "shape");
    game.message = "Answer shape revealed. This run will be ranked below no-shape runs when scores tie.";
  }
  renderInfinitiveGameRun();
}

function revealInfinitiveGameFirstLetter() {
  const game = getInfinitiveGameState();
  const entry = currentInfinitiveGameEntry(game);
  if (!entry) return;
  if (!game.shapeRevealed) {
    game.shapeRevealed = true;
    markInfinitiveGameHintUsed(game, "shape");
  }
  game.revealed = revealMatchingInfinitiveLetters(entry.infinitive, Array.from(entry.infinitive || "")[0] || "", game.revealed);
  game.revealed[0] = true;
  markInfinitiveGameHintUsed(game, "first-letter");
  game.message = "First letter revealed.";
  renderInfinitiveGameRun();
}

function buildGenericInfinitiveGameClue(entry) {
  const infinitive = cleanText(entry?.infinitive || "");
  const lower = infinitive.toLocaleLowerCase("es-ES");
  const reflexive = lower.endsWith("se");
  const base = reflexive ? lower.slice(0, -2) : lower;
  const ending = base.endsWith("ar") ? "-ar" : base.endsWith("er") ? "-er" : base.endsWith("ir") ? "-ir" : "";
  const parts = [];
  if (reflexive) parts.push("It is reflexive, so the infinitive ends in -se.");
  if (ending) parts.push(`It belongs to the ${ending} infinitive family.`);
  parts.push("Think of the infinitive form, not a conjugated form.");
  return parts.join(" ");
}

function getInfinitiveGameClue(entry) {
  const key = normalize(entry?.infinitive || "");
  const note = INFINITIVE_GAME_CLUE_NOTES[key] || buildGenericInfinitiveGameClue(entry);
  return note;
}

function showInfinitiveGameClue() {
  const game = getInfinitiveGameState();
  const entry = currentInfinitiveGameEntry(game);
  if (!entry) return;
  markInfinitiveGameHintUsed(game, "clue");
  game.clueText = getInfinitiveGameClue(entry);
  game.message = "Clue shown.";
  renderInfinitiveGameRun();
}

function renderInfinitiveGameLives(lives) {
  const count = Math.max(0, Math.min(INFINITIVE_GAME_LIVES, Number(lives) || 0));
  return Array.from({ length: INFINITIVE_GAME_LIVES }, (_, idx) => (
    `<span class="infinitiveGameLife ${idx < count ? "isAlive" : ""}" aria-hidden="true"></span>`
  )).join("");
}

function revealMatchingInfinitiveLetters(target, guess, previous = []) {
  const targetChars = Array.from(cleanText(target || ""));
  const targetNorm = Array.from(normalizeInfinitiveGameToken(target || ""));
  const guessNorm = Array.from(normalizeInfinitiveGameToken(guess || ""));
  return targetChars.map((char, idx) => {
    if (!/\p{L}/u.test(char)) return true;
    return !!previous[idx] || (!!guessNorm[idx] && guessNorm[idx] === targetNorm[idx]);
  });
}

function renderInfinitiveGameMask(entry, revealed = [], forceReveal = false) {
  const chars = Array.from(entry?.infinitive || "");
  return `
    <div class="infinitiveGameMask" aria-label="Answer progress">
      ${chars.map((char, idx) => {
        const isLetter = /\p{L}/u.test(char);
        const show = forceReveal || !isLetter || revealed[idx];
        return `
          <span class="infinitiveGameLetter ${show ? "isRevealed" : ""}">
            ${show ? escapeHtml(char) : "_"}
          </span>
        `;
      }).join("")}
    </div>
  `;
}

function renderInfinitiveGameRun() {
  const game = getInfinitiveGameState();
  const entry = currentInfinitiveGameEntry(game);
  if (!entry) return;
  const progress = `${Math.min(game.currentIndex + 1, game.entries.length)} / ${game.entries.length}`;
  const score = `${game.correctCount}/${game.entries.length}`;
  const shapeLabel = game.shapeRevealed ? "Shape revealed" : "Shape hidden";
  const shapeBody = game.shapeRevealed
    ? renderInfinitiveGameMask(entry, game.revealed)
    : `<div class="infinitiveGameShapeHidden">Answer shape hidden. Reveal it if you want word-length and letter-position help.</div>`;
  const helpCount = Math.max(0, Number(game.hintCount) || 0);
  const body = `
    <div class="infinitiveGameTop">
      <div>
        <div class="practiceSectionTitle">Prompt</div>
        <div class="infinitiveGameProgress">${escapeHtml(progress)}</div>
      </div>
      <div class="infinitiveGamePills">
        <div class="practiceScorePill practiceScorePill--good">Score ${escapeHtml(score)}</div>
        <div class="practiceScorePill">Lives ${renderInfinitiveGameLives(game.lives)}</div>
        <div class="practiceScorePill">${escapeHtml(shapeLabel)}</div>
        <div class="practiceScorePill">Help ${helpCount}</div>
      </div>
    </div>
    <div class="practicePanel infinitiveGamePromptPanel">
      <div class="practiceSectionTitle">English meaning</div>
      <div class="infinitiveGamePrompt">${escapeHtml(entry.meaning)}</div>
      <div class="infinitiveGameSubPrompt">Type the Spanish infinitive.</div>
    </div>
    <div class="practicePanel">
      <div class="practiceSectionTitle">Answer shape</div>
      ${shapeBody}
      <div class="infinitiveGameHelpActions">
        <button type="button" class="practiceSecondaryBtn" data-infinitive-game-reveal-shape ${game.shapeRevealed ? "disabled" : ""}>Reveal shape</button>
        <button type="button" class="practiceSecondaryBtn" data-infinitive-game-first-letter>First letter</button>
        <button type="button" class="practiceSecondaryBtn" data-infinitive-game-clue>Verb clue</button>
      </div>
      ${game.clueText ? `<div class="infinitiveGameClue">${escapeHtml(game.clueText)}</div>` : ""}
    </div>
    ${game.message ? `<div class="infinitiveGameMessage">${escapeHtml(game.message)}</div>` : ""}
    <div class="infinitiveGameInputRow">
      <input
        class="practiceTextInput infinitiveGameInput"
        type="text"
        data-infinitive-game-input
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        inputmode="text"
        aria-label="Spanish infinitive"
      >
      <button type="button" class="practiceActionBtn" data-infinitive-game-submit>Submit</button>
    </div>
    <div class="practiceTypingHint">Spanish characters: Ctrl/Cmd+Shift+A/E/I/O/U/N. If Chrome catches N, Ctrl/Cmd+Shift+; also gives ñ. Double-space submits.</div>
  `;
  showPracticeModal(
    "Infinitive recall",
    `${infinitiveGameListLabel(game.listId)} - ${formatInfinitiveGameSetLabel(game.setNumber)} - ${game.playerName}`,
    body,
    { locked: true }
  );
  setTimeout(() => {
    const input = document.querySelector("#practiceModal [data-infinitive-game-input]");
    input?.focus();
  }, 0);
}

function finishInfinitiveGame(completed) {
  const game = getInfinitiveGameState();
  const submittedAtMs = Date.now();
  game.mode = "result";
  game.completed = !!completed;
  game.failed = !completed;
  game.submittedAtMs = submittedAtMs;
  game.durationMs = Math.max(0, submittedAtMs - (Number(game.startedAtMs) || submittedAtMs));
  if (game.leaderboardEligible === false) {
    game.leaderboardStatus = "unavailable";
    game.leaderboardMessage = "Missed-verbs study runs are local and are not posted to competitive leaderboards.";
    game.leaderboardData = null;
    renderInfinitiveGameResult();
    return;
  }
  game.leaderboardStatus = "saving";
  game.leaderboardMessage = "";
  game.leaderboardData = null;
  renderInfinitiveGameResult();
  submitInfinitiveGameScoreOnline(buildInfinitiveGameScorePayload(game));
}

function resetCurrentInfinitiveGameHelp(game) {
  game.lives = INFINITIVE_GAME_LIVES;
  game.revealed = [];
  game.shapeRevealed = false;
  game.clueText = "";
}

function advanceInfinitiveGame(message = "") {
  const game = getInfinitiveGameState();
  game.currentIndex += 1;
  resetCurrentInfinitiveGameHelp(game);
  game.message = message;
  if (game.currentIndex >= (game.entries?.length || 0)) {
    finishInfinitiveGame(true);
    return;
  }
  renderInfinitiveGameRun();
}

function submitInfinitiveGameGuess() {
  const game = getInfinitiveGameState();
  const entry = currentInfinitiveGameEntry(game);
  if (!entry) return;
  const input = document.querySelector("#practiceModal [data-infinitive-game-input]");
  const guess = normalizeInfinitiveGameInputValue(input?.value || "");
  if (!guess) {
    game.message = "Type an answer first.";
    renderInfinitiveGameRun();
    return;
  }
  const isCorrect = normalizeInfinitiveGameToken(guess) === entry.normalizedAnswer;
  if (isCorrect) {
    game.answers.push({
      index: game.currentIndex,
      verbKey: entry.verbKey,
      infinitive: entry.infinitive,
      input: guess,
      correct: true,
      wrongBeforeCorrect: INFINITIVE_GAME_LIVES - game.lives
    });
    game.correctCount += 1;
    advanceInfinitiveGame("Correct.");
    return;
  }

  game.wrongCount += 1;
  game.lives -= 1;
  game.revealed = revealMatchingInfinitiveLetters(entry.infinitive, guess, game.revealed);
  if (game.lives <= 0) {
    game.answers.push({
      index: game.currentIndex,
      verbKey: entry.verbKey,
      infinitive: entry.infinitive,
      input: guess,
      correct: false,
      missed: true,
      wrongAttempts: INFINITIVE_GAME_LIVES
    });
    advanceInfinitiveGame(`Missed: ${entry.infinitive}. Moving on.`);
    return;
  }
  game.message = game.shapeRevealed
    ? `${game.lives} ${game.lives === 1 ? "life" : "lives"} left. Correctly placed letters are shown.`
    : `${game.lives} ${game.lives === 1 ? "life" : "lives"} left. Reveal the shape if you want word-length help.`;
  renderInfinitiveGameRun();
}

function buildInfinitiveGameScorePayload(game) {
  const startedAtMs = Number(game.startedAtMs) || Date.now();
  const submittedAtMs = Number(game.submittedAtMs) || Date.now();
  return {
    attemptId: game.attemptId,
    playerName: game.playerName,
    ...learnerCredentials(game.playerName, game.passcode),
    attemptToken: game.attemptToken,
    listId: game.listId,
    setNumber: game.setNumber,
    setVersion: INFINITIVE_GAME_VERSION,
    verbKeys: (game.entries || []).map(entry => entry.verbKey),
    answers: (game.answers || []).map(answer => ({
      index: Number(answer.index) || 0,
      verbKey: answer.verbKey || "",
      input: answer.input || ""
    })),
    score: game.correctCount,
    total: game.entries?.length || 0,
    completed: !!game.completed,
    wrongCount: game.wrongCount,
    shapeRevealed: Math.max(0, Number(game.shapeRevealCount) || 0) > 0,
    hintCount: Math.max(0, Number(game.hintCount) || 0),
    helpedVerbCount: Math.max(0, Number(game.helpedVerbCount) || 0),
    shapeRevealCount: Math.max(0, Number(game.shapeRevealCount) || 0),
    firstLetterCount: Math.max(0, Number(game.firstLetterCount) || 0),
    clueCount: Math.max(0, Number(game.clueCount) || 0),
    leaderboardEligible: game.leaderboardEligible !== false,
    startedAt: new Date(startedAtMs).toISOString(),
    submittedAt: new Date(submittedAtMs).toISOString(),
    durationMs: game.durationMs || Math.max(0, submittedAtMs - startedAtMs)
  };
}

function sortInfinitiveGameLeaderboardEntries(entries) {
  return [...(entries || [])].sort((a, b) => {
    const scoreDiff = (Number(b.score) || 0) - (Number(a.score) || 0);
    if (scoreDiff) return scoreDiff;
    const completedDiff = Number(!!b.completed) - Number(!!a.completed);
    if (completedDiff) return completedDiff;
    const durationDiff = (Number(a.durationMs) || 0) - (Number(b.durationMs) || 0);
    if (durationDiff) return durationDiff;
    return (Number(a.rank) || 0) - (Number(b.rank) || 0);
  });
}

function formatInfinitiveGameHelpSummary(entry) {
  const helped = Number(entry.helpedVerbCount) || 0;
  const hints = Number(entry.hintCount) || 0;
  if (!helped && !hints) return "None";
  return `${helped} verbs / ${hints} hints`;
}

function renderInfinitiveGameLeaderboardTable(leaderboard, options = {}) {
  const entries = sortInfinitiveGameLeaderboardEntries(leaderboard?.entries);
  const totalAttempts = Number(leaderboard?.totalAttempts) || entries.length;
  const rankText = options.rankText || pluralizePracticeAttempt(totalAttempts);
  if (!entries.length) {
    return `
      <div class="practiceLeaderboardRank">${escapeHtml(rankText)}</div>
      <div class="practiceEmptyState">No scores yet for this game set.</div>
    `;
  }
  const rows = entries.map(entry => `
    <tr class="${entry.isCurrentAttempt ? "practiceLeaderboardCurrent" : ""}">
      <td>${entry.rank || ""}</td>
      <td>${escapeHtml(entry.playerName || "")}</td>
      <td class="practiceSummaryScore">${Number(entry.score) || 0}/${Number(entry.total) || 0}</td>
      <td>${entry.completed ? "Finished" : "Stopped"}</td>
      <td>${escapeHtml(formatInfinitiveGameHelpSummary(entry))}</td>
      <td>${Number(entry.wrongCount) || 0}</td>
      <td>${formatPracticeDuration(entry.durationMs || 0)}</td>
    </tr>
  `).join("");
  return `
    <div class="practiceLeaderboardRank">
      ${escapeHtml(rankText)}
      ${options.duration ? `<span>${escapeHtml(options.duration)}</span>` : ""}
    </div>
    <table class="practiceSummaryTable practiceLeaderboardTable infinitiveGameLeaderboardTable">
      <thead>
        <tr><th>Rank</th><th>Player</th><th>Score</th><th>Result</th><th>Help</th><th>Wrong</th><th>Time</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderInfinitiveGameLeaderboardPanel() {
  const game = getInfinitiveGameState();
  const status = game.leaderboardStatus || "idle";
  const leaderboard = game.leaderboardData;
  const message = game.leaderboardMessage || "";
  let content = "";
  if (status === "loading") {
    content = `<div class="practiceEmptyState">Loading leaderboard...</div>`;
  } else if (status === "saving") {
    content = `<div class="practiceEmptyState">Saving online score...</div>`;
  } else if (status === "saved" && leaderboard) {
    const duration = game.durationMs ? formatPracticeDuration(game.durationMs) : "";
    content = renderInfinitiveGameLeaderboardTable(leaderboard, {
      rankText: leaderboard.rank ? `Rank ${leaderboard.rank} of ${leaderboard.totalAttempts || 0}` : pluralizePracticeAttempt(leaderboard.totalAttempts || 0),
      duration
    });
  } else if (status === "unavailable") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Online scores need storage setup.")}</div>`;
  } else if (status === "error") {
    content = `<div class="practiceEmptyState">${escapeHtml(message || "Leaderboard could not be loaded.")}</div>`;
  } else {
    content = `<div class="practiceEmptyState">Leaderboard not loaded yet.</div>`;
  }
  return `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Infinitive leaderboard</div>
      ${content}
    </div>
  `;
}

async function loadInfinitiveGameLeaderboardOnline(listId, setNumber, attemptId = "") {
  const game = getInfinitiveGameState();
  const requestKey = `${getInfinitiveGameListId(listId)}:${getInfinitiveGameSetNumber(setNumber)}:${attemptId}`;
  game.leaderboardRequestKey = requestKey;
  try {
    const params = new URLSearchParams({
      listId: getInfinitiveGameListId(listId),
      setNumber: String(getInfinitiveGameSetNumber(setNumber))
    });
    if (attemptId) params.set("attemptId", attemptId);
    const data = await window.IVC_API.get(`/api/infinitive-game-scores?${params.toString()}`);
    if (getInfinitiveGameState().leaderboardRequestKey !== requestKey) return;
    if (data.configured === false) {
      game.leaderboardStatus = "unavailable";
      game.leaderboardMessage = data.message || "Online scores need storage setup.";
      game.leaderboardData = null;
    } else {
      game.leaderboardStatus = "saved";
      game.leaderboardMessage = "";
      game.leaderboardData = data.leaderboard || null;
    }
  } catch {
    if (getInfinitiveGameState().leaderboardRequestKey !== requestKey) return;
    game.leaderboardStatus = "error";
    game.leaderboardMessage = "Leaderboard could not be reached.";
    game.leaderboardData = null;
  }
  if (getInfinitiveGameState().mode === "result") renderInfinitiveGameResult();
  else renderInfinitiveGameLeaderboardView({ skipLoad: true });
}

async function submitInfinitiveGameScoreOnline(payload) {
  const game = getInfinitiveGameState();
  const attemptId = payload.attemptId;
  try {
    const data = await window.IVC_API.post("/api/infinitive-game-scores", payload);
    if (getInfinitiveGameState().attemptId !== attemptId) return;
    captureLearnerSession(game.playerName, data.account);
    if (data.configured === false) {
      game.leaderboardStatus = "unavailable";
      game.leaderboardMessage = data.message || "Online scores need storage setup.";
      game.leaderboardData = null;
    } else {
      game.leaderboardStatus = "saved";
      game.leaderboardMessage = "";
      game.leaderboardData = data.leaderboard || null;
    }
  } catch {
    if (getInfinitiveGameState().attemptId !== attemptId) return;
    game.leaderboardStatus = "error";
    game.leaderboardMessage = "Online score could not be reached.";
    game.leaderboardData = null;
  }
  renderInfinitiveGameResult();
}

function getInfinitiveGameAnswerByIndex(game) {
  const map = new Map();
  (game.answers || []).forEach((answer, idx) => {
    const answerIndex = Number.isFinite(Number(answer.index)) ? Number(answer.index) : idx;
    map.set(answerIndex, answer);
  });
  return map;
}

function getInfinitiveGameHelpedIndexes(game) {
  const indexes = new Set();
  (game.helpedVerbKeys || []).forEach(key => {
    const index = Number(key);
    if (Number.isInteger(index) && index >= 0) indexes.add(index);
  });
  return indexes;
}

function getInfinitiveGameReviewRows(game) {
  const answers = getInfinitiveGameAnswerByIndex(game);
  const helpedIndexes = getInfinitiveGameHelpedIndexes(game);
  return (game.entries || []).map((entry, idx) => {
    const answer = answers.get(idx) || null;
    const correct = !!answer?.correct;
    const attempted = !!answer;
    const helped = helpedIndexes.has(idx);
    return {
      index: idx,
      entry,
      input: answer?.input || "",
      correct,
      helped,
      attempted,
      status: correct ? (helped ? "Correct with help" : "Correct") : attempted ? (helped ? "Missed with help" : "Missed") : "Not reached"
    };
  });
}

function getInfinitiveGameMissedEntries(game) {
  return getInfinitiveGameReviewRows(game)
    .filter(row => !row.correct)
    .map(row => row.entry);
}

function getInfinitiveGameReviewEntries(game, options = {}) {
  return getInfinitiveGameReviewRows(game)
    .filter(row => !row.correct || (options.includeHelped && row.helped))
    .map(row => row.entry);
}

function renderInfinitiveGameReview(game) {
  const rows = getInfinitiveGameReviewRows(game);
  if (!rows.length) return "";
  const rowHtml = rows.map(row => `
    <tr class="${row.correct ? "infinitiveGameReviewCorrect" : "infinitiveGameReviewMissed"}">
      <td>${row.index + 1}</td>
      <td>${escapeHtml(row.entry.meaning || "")}</td>
      <td>${escapeHtml(row.entry.infinitive || "")}</td>
      <td>${escapeHtml(row.input || "-")}</td>
      <td>${escapeHtml(row.status)}</td>
    </tr>
  `).join("");
  const openAttr = rows.length <= 80 ? " open" : "";
  return `
    <details class="practiceAdvancedDetails infinitiveGameReviewDetails"${openAttr}>
      <summary>Review answers</summary>
      <div class="practiceLeaderboardTableWrap infinitiveGameReviewWrap">
        <table class="practiceSummaryTable infinitiveGameReviewTable">
          <thead>
            <tr><th>#</th><th>English</th><th>Spanish</th><th>Your answer</th><th>Result</th></tr>
          </thead>
          <tbody>${rowHtml}</tbody>
        </table>
      </div>
    </details>
  `;
}

function startInfinitiveGameStudyRun(entries, sourceGame, options = {}) {
  if (!entries?.length) return;
  PRACTICE_STATE.infinitiveGame = defaultInfinitiveGameState({
    mode: "run",
    listId: sourceGame.listId,
    setNumber: sourceGame.setNumber,
    playerName: sourceGame.playerName,
    entries: entries.map(entry => ({ ...entry })),
    startedAtMs: Date.now(),
    attemptId: createInfinitiveGameAttemptId(),
    leaderboardEligible: false,
    message: options.message || "Focused study run. This score will not be posted to the leaderboard."
  });
  renderInfinitiveGameRun();
}

function renderInfinitiveGameResult() {
  const game = getInfinitiveGameState();
  const failedEntry = game.failed ? currentInfinitiveGameEntry(game) : null;
  const percent = game.entries?.length ? Math.round((game.correctCount / game.entries.length) * 100) : 0;
  const missedCount = getInfinitiveGameMissedEntries(game).length;
  const missedAndHelpedCount = getInfinitiveGameReviewEntries(game, { includeHelped: true }).length;
  const helpedRetryLabel = missedCount
    ? `Recall missed + helped (${missedAndHelpedCount})`
    : `Recall helped (${missedAndHelpedCount})`;
  const helpSummary = formatInfinitiveGameHelpSummary({
    helpedVerbCount: game.helpedVerbCount,
    hintCount: game.hintCount
  });
  const body = `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Result</div>
      <div class="infinitiveGameResultGrid">
        <div><span>Score</span><strong>${game.correctCount}/${game.entries.length}</strong></div>
        <div><span>Percent</span><strong>${percent}%</strong></div>
        <div><span>Time</span><strong>${formatPracticeDuration(game.durationMs || 0)}</strong></div>
        <div><span>Wrong tries</span><strong>${game.wrongCount}</strong></div>
        <div><span>Help used</span><strong>${escapeHtml(helpSummary)}</strong></div>
      </div>
      ${failedEntry ? `
        <div class="infinitiveGameAnswerReveal">
          Answer: <strong>${escapeHtml(failedEntry.infinitive)}</strong>
          <span>${escapeHtml(failedEntry.meaning)}</span>
        </div>
      ` : ""}
    </div>
    ${renderInfinitiveGameReview(game)}
    ${renderInfinitiveGameLeaderboardPanel()}
    <div class="practiceActions">
      ${missedCount ? `<button type="button" class="practiceSecondaryBtn" data-infinitive-game-missed>Recall missed (${missedCount})</button>` : ""}
      ${missedAndHelpedCount > missedCount ? `<button type="button" class="practiceSecondaryBtn" data-infinitive-game-missed-helped>${escapeHtml(helpedRetryLabel)}</button>` : ""}
      <button type="button" class="practiceSecondaryBtn" data-infinitive-game-retry>Try this set again</button>
      <button type="button" class="practiceSecondaryBtn" data-infinitive-game-setup>Change setup</button>
      <button type="button" class="practiceActionBtn" data-infinitive-game-leaderboard>Leaderboard</button>
    </div>
  `;
  showPracticeModal(
    "Infinitive recall result",
    `${infinitiveGameListLabel(game.listId)} - ${formatInfinitiveGameSetLabel(game.setNumber)} - ${game.playerName}`,
    body
  );
}

function renderInfinitiveGameLeaderboardView(options = {}) {
  const current = getInfinitiveGameState();
  const listId = getInfinitiveGameListId(options.listId || current.listId);
  const setNumber = getInfinitiveGameSetNumber(options.setNumber ?? current.setNumber);
  PRACTICE_STATE.infinitiveGame = defaultInfinitiveGameState({
    ...current,
    mode: "leaderboard",
    listId,
    setNumber,
    leaderboardStatus: options.skipLoad ? current.leaderboardStatus : "loading",
    leaderboardMessage: options.skipLoad ? current.leaderboardMessage : "",
    leaderboardData: options.skipLoad ? current.leaderboardData : null
  });
  const game = getInfinitiveGameState();
  const body = `
    ${renderInfinitiveGameLeaderboardPanel()}
    <div class="practicePanel">
      <div class="practiceSectionTitle">Board setup</div>
      <div class="practiceOptionsGrid practiceOptionsGrid--two">${renderInfinitiveGameListOptions(listId)}</div>
      <div class="stackGapMd"></div>
      <div class="practiceOptionsGrid">${renderInfinitiveGameSetOptions(listId, setNumber)}</div>
    </div>
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-infinitive-game-refresh>Refresh</button>
      <button type="button" class="practiceSecondaryBtn" data-infinitive-game-setup>Recall setup</button>
      <button type="button" class="practiceActionBtn" data-infinitive-game-start>Play this board</button>
    </div>
  `;
  showPracticeModal(
    "Infinitive leaderboard",
    `${infinitiveGameListLabel(game.listId)} - ${formatInfinitiveGameSetLabel(game.setNumber)}`,
    body
  );
  if (!options.skipLoad) loadInfinitiveGameLeaderboardOnline(listId, setNumber);
}

const FLASHCARD_VERSION = 2;
const FLASHCARD_AGAIN_GAP = 3;
const FLASHCARD_SESSION_SIZE_MIN = 5;
const FLASHCARD_SESSION_SIZE_MAX = 100;
const FLASHCARD_SESSION_SIZE_STEP = 5;
const FLASHCARD_CLOZE_TENSE_KEYS = [
  "1", "2", "3", "4", "5", "6", "7",
  "8", "9", "10", "11", "12", "13", "14",
  "imperative"
];
const FLASHCARD_LEGACY_DEFAULT_TENSE_KEYS = ["1", "2", "3", "4", "5"];
const FLASHCARD_DEFAULT_TENSE_KEYS = ["1", "3", "4"];
const FLASHCARD_DECKS = {
  "essential55-verbs": {
    id: "essential55-verbs",
    listId: "essential55",
    cardType: "verb-forward",
    label: "Essential 55 · Spanish → English",
    description: "See the Spanish infinitive, then reveal its English meaning."
  },
  "essential55-reverse": {
    id: "essential55-reverse",
    listId: "essential55",
    cardType: "verb-reverse",
    label: "Essential 55 · English → Spanish",
    description: "See the English meaning, then reveal the Spanish infinitive."
  },
  "essential55-cloze": {
    id: "essential55-cloze",
    listId: "essential55",
    cardType: "cloze",
    label: "Essential 55 · Sentence cloze",
    description: "Complete a translated sentence in your selected tenses."
  },
  "core501-verbs": {
    id: "core501-verbs",
    listId: "core501",
    cardType: "verb-forward",
    label: "Full 501 · Spanish → English",
    description: "See the Spanish infinitive, then reveal its English meaning."
  },
  "core501-reverse": {
    id: "core501-reverse",
    listId: "core501",
    cardType: "verb-reverse",
    label: "Full 501 · English → Spanish",
    description: "See the English meaning, then reveal the Spanish infinitive."
  },
  "core501-cloze": {
    id: "core501-cloze",
    listId: "core501",
    cardType: "cloze",
    label: "Full 501 · Sentence cloze",
    description: "Complete a translated sentence in your selected tenses."
  }
};
const FLASHCARD_DECK_ORDER = [
  "essential55-verbs",
  "core501-verbs",
  "essential55-reverse",
  "core501-reverse",
  "essential55-cloze",
  "core501-cloze"
];
const FLASHCARD_PERSON_SPECS = [
  { number: "sg", tableKey: "singular", index: 0, es: "yo", en: "I", objectEn: "me", bePresent: "am", bePast: "was", have: "have" },
  { number: "sg", tableKey: "singular", index: 1, es: "tú", en: "you", objectEn: "you", bePresent: "are", bePast: "were", have: "have" },
  { number: "sg", tableKey: "singular", index: 2, es: "él", en: "he", objectEn: "him", bePresent: "is", bePast: "was", have: "has" },
  { number: "pl", tableKey: "plural", index: 0, es: "nosotros", en: "we", objectEn: "us", bePresent: "are", bePast: "were", have: "have" },
  { number: "pl", tableKey: "plural", index: 1, es: "vosotros", en: "you all", objectEn: "you all", bePresent: "are", bePast: "were", have: "have" },
  { number: "pl", tableKey: "plural", index: 2, es: "ellos", en: "they", objectEn: "them", bePresent: "are", bePast: "were", have: "have" }
];
const FLASHCARD_IMPERATIVE_SPECS = [
  { slot: "tu", label: "tú" },
  { slot: "usted", label: "usted" },
  { slot: "nosotros", label: "nosotros" },
  { slot: "vosotros", label: "vosotros" },
  { slot: "ustedes", label: "ustedes" }
];
let FLASHCARD_PROGRESS_CACHE = null;
const FLASHCARD_EXAMPLE_PAIR_CACHE = new Map();

function defaultFlashcardProgressStore() {
  const playerName = sanitizePracticePlayerName(loadPracticePlayerName());
  return {
    version: FLASHCARD_VERSION,
    profiles: {},
    settings: {
      deckId: "essential55-verbs",
      selectedKeys: [...FLASHCARD_DEFAULT_TENSE_KEYS],
      sessionSize: 20,
      playerName
    }
  };
}

function flashcardProfileKey(playerName) {
  const cleaned = sanitizePracticePlayerName(playerName);
  if (!cleaned) return "";
  return window.IVC_TEXT.playerSlug(cleaned) || "";
}

function getFlashcardProgressStore() {
  if (FLASHCARD_PROGRESS_CACHE) return FLASHCARD_PROGRESS_CACHE;
  const fallback = defaultFlashcardProgressStore();
  try {
    const parsed = JSON.parse(localStorage.getItem(FLASHCARD_STORAGE_KEY) || "null");
    if (!parsed || typeof parsed !== "object") {
      FLASHCARD_PROGRESS_CACHE = fallback;
      return FLASHCARD_PROGRESS_CACHE;
    }
    const parsedSettings = parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {};
    const storedPlayerName = sanitizePracticePlayerName(parsedSettings.playerName || "");
    const playerName = sanitizePracticePlayerName(fallback.settings.playerName);
    const rawSelectedKeys = Array.isArray(parsedSettings.selectedKeys)
      ? parsedSettings.selectedKeys
      : fallback.settings.selectedKeys;
    const selectedKeys = Number(parsed.version) < FLASHCARD_VERSION &&
      hasSameTenseKeySet(rawSelectedKeys, FLASHCARD_LEGACY_DEFAULT_TENSE_KEYS)
      ? [...FLASHCARD_DEFAULT_TENSE_KEYS]
      : rawSelectedKeys;
    const profiles = parsed.profiles && typeof parsed.profiles === "object"
      ? { ...parsed.profiles }
      : {};
    if (parsed.cards && typeof parsed.cards === "object") {
      const migrationPlayerName = storedPlayerName || "Scott";
      const profileKey = flashcardProfileKey(migrationPlayerName);
      if (profileKey) {
        const existing = profiles[profileKey] && typeof profiles[profileKey] === "object"
          ? profiles[profileKey]
          : {};
        profiles[profileKey] = {
          displayName: migrationPlayerName,
          cards: {
            ...parsed.cards,
            ...(existing.cards && typeof existing.cards === "object" ? existing.cards : {})
          }
        };
      }
    }
    FLASHCARD_PROGRESS_CACHE = {
      version: FLASHCARD_VERSION,
      profiles,
      settings: {
        ...fallback.settings,
        ...parsedSettings,
        selectedKeys,
        playerName
      }
    };
    saveFlashcardProgressStore();
  } catch {
    FLASHCARD_PROGRESS_CACHE = fallback;
  }
  return FLASHCARD_PROGRESS_CACHE;
}

function saveFlashcardProgressStore() {
  try {
    localStorage.setItem(FLASHCARD_STORAGE_KEY, JSON.stringify(getFlashcardProgressStore()));
  } catch {
    // Keep the current session usable if local storage is unavailable.
  }
}

function getFlashcardProgressCards(playerName) {
  const store = getFlashcardProgressStore();
  const displayName = sanitizePracticePlayerName(
    playerName ||
    PRACTICE_STATE.flashcards?.playerName ||
    store.settings?.playerName ||
    loadPracticePlayerName()
  );
  if (!displayName) return {};
  const profileKey = flashcardProfileKey(displayName);
  if (!profileKey) return {};
  const current = store.profiles[profileKey];
  if (!current || typeof current !== "object") {
    store.profiles[profileKey] = { displayName, cards: {} };
  } else {
    current.displayName = displayName;
    if (!current.cards || typeof current.cards !== "object") current.cards = {};
  }
  return store.profiles[profileKey].cards;
}

function getFlashcardDeck(deckId) {
  return FLASHCARD_DECKS[deckId] || FLASHCARD_DECKS["essential55-verbs"];
}

function getOrderedFlashcardDecks() {
  return FLASHCARD_DECK_ORDER.map(id => FLASHCARD_DECKS[id]).filter(Boolean);
}

function sanitizeFlashcardTenseKeys(keys) {
  const allowed = new Set(FLASHCARD_CLOZE_TENSE_KEYS);
  const out = [];
  (Array.isArray(keys) ? keys : []).forEach(key => {
    const value = String(key || "");
    if (allowed.has(value) && !out.includes(value)) out.push(value);
  });
  return out.length ? out : [...FLASHCARD_DEFAULT_TENSE_KEYS];
}

function sanitizeFlashcardSessionSize(value) {
  return sanitizeFlashcardSessionSizeForMax(value, FLASHCARD_SESSION_SIZE_MAX);
}

function getFlashcardSessionSizeMax(totalCards) {
  const count = Math.max(0, Number(totalCards) || 0);
  return Math.max(FLASHCARD_SESSION_SIZE_MIN, Math.min(FLASHCARD_SESSION_SIZE_MAX, count || FLASHCARD_SESSION_SIZE_MAX));
}

function sanitizeFlashcardSessionSizeForMax(value, maxCards) {
  const max = getFlashcardSessionSizeMax(maxCards);
  const raw = Math.round(Number(value) || 20);
  const stepped = Math.round(raw / FLASHCARD_SESSION_SIZE_STEP) * FLASHCARD_SESSION_SIZE_STEP;
  return Math.max(FLASHCARD_SESSION_SIZE_MIN, Math.min(max, stepped));
}

function defaultFlashcardState(overrides = {}) {
  return {
    mode: "setup",
    deckId: "essential55-verbs",
    selectedKeys: [...FLASHCARD_DEFAULT_TENSE_KEYS],
    sessionSize: 20,
    playerName: sanitizePracticePlayerName(loadPracticePlayerName()),
    passcode: "",
    progressSort: "hardest",
    queue: [],
    currentIndex: 0,
    revealed: false,
    startedAtMs: 0,
    finishedAtMs: 0,
    durationMs: 0,
    initialCardCount: 0,
    ratingCounts: { again: 0, hard: 0, good: 0, easy: 0 },
    ...overrides
  };
}

function getFlashcardState() {
  if (!PRACTICE_STATE.flashcards) {
    const settings = getFlashcardProgressStore().settings || {};
    PRACTICE_STATE.flashcards = defaultFlashcardState({
      deckId: getFlashcardDeck(settings.deckId).id,
      selectedKeys: sanitizeFlashcardTenseKeys(settings.selectedKeys),
      sessionSize: sanitizeFlashcardSessionSize(settings.sessionSize),
      playerName: sanitizePracticePlayerName(PRACTICE_STATE.playerName || loadPracticePlayerName())
    });
  }
  return PRACTICE_STATE.flashcards;
}

function saveFlashcardSettings(game) {
  const store = getFlashcardProgressStore();
  const deckId = getFlashcardDeck(game.deckId).id;
  const selectedKeys = sanitizeFlashcardTenseKeys(game.selectedKeys);
  const sessionMax = getFlashcardSessionSizeMax(buildFlashcardDeckRefs(deckId, selectedKeys).length);
  store.settings = {
    deckId,
    selectedKeys,
    sessionSize: sanitizeFlashcardSessionSizeForMax(game.sessionSize, sessionMax),
    playerName: sanitizePracticePlayerName(game.playerName || loadPracticePlayerName())
  };
  saveFlashcardProgressStore();
}

function normalizeFlashcardProgressRecord(raw) {
  if (!raw || typeof raw !== "object") return null;
  const lastRating = cleanText(raw.lastRating || "");
  return {
    reps: Math.max(0, Math.round(Number(raw.reps) || 0)),
    lapses: Math.max(0, Math.round(Number(raw.lapses) || 0)),
    ease: Math.max(1.3, Number(raw.ease) || 2.5),
    intervalDays: Math.max(0, Number(raw.intervalDays) || 0),
    dueAt: Math.max(0, Math.round(Number(raw.dueAt) || 0)),
    lastReviewedAt: Math.max(0, Math.round(Number(raw.lastReviewedAt) || 0)),
    lastRating
  };
}

function flashcardProgressShouldReplace(existing, incoming) {
  if (!existing) return true;
  const existingReviewed = Number(existing.lastReviewedAt) || 0;
  const incomingReviewed = Number(incoming.lastReviewedAt) || 0;
  if (incomingReviewed !== existingReviewed) return incomingReviewed > existingReviewed;
  return (Number(incoming.reps) || 0) >= (Number(existing.reps) || 0);
}

function serializeFlashcardProgressCards(playerName) {
  const source = getFlashcardProgressCards(playerName);
  const out = {};
  Object.entries(source || {}).forEach(([cardId, raw]) => {
    const progress = normalizeFlashcardProgressRecord(raw);
    if (!progress || (!progress.reps && !progress.lastReviewedAt)) return;
    out[cardId] = progress;
  });
  return out;
}

function mergeFlashcardProgressCards(playerName, incomingCards, deletedCardIds = []) {
  const cards = getFlashcardProgressCards(playerName);
  (deletedCardIds || []).forEach(cardId => delete cards[cardId]);
  Object.entries(incomingCards && typeof incomingCards === "object" ? incomingCards : {}).forEach(([cardId, raw]) => {
    const progress = normalizeFlashcardProgressRecord(raw);
    if (!progress) return;
    const existing = normalizeFlashcardProgressRecord(cards[cardId]);
    if (flashcardProgressShouldReplace(existing, progress)) cards[cardId] = progress;
  });
  saveFlashcardProgressStore();
}

async function postFlashcardProgressOnline(payload) {
  return await window.IVC_API.post("/api/flashcard-progress", payload);
}

async function authenticateLearnerAccountOnline(setup, options = {}) {
  const playerName = sanitizePracticePlayerName(setup?.playerName || "");
  const passcode = sanitizeFlashcardPasscode(setup?.passcode || "");
  const credentials = passcode ? { playerName, passcode } : learnerCredentials(playerName);
  if (!playerName) {
    if (options.alert !== false) alert("Choose a learner or enter a name.");
    return false;
  }
  if (!credentials.sessionToken && passcode.length < 4) {
    if (options.alert !== false) alert("Enter a passcode of at least 4 characters.");
    return false;
  }
  setFlashcardAccountStatus("syncing", "Signing in...", {
    playerName,
    passcode,
    authenticated: false
  });
  updateFlashcardAccountDomStatus("syncing", "Signing in...");
  try {
    const data = await window.IVC_API.post("/api/learner-account", { action: "auth", ...credentials });
    if (data.configured === false) {
      setFlashcardAccountStatus("unavailable", data.message || "Learner accounts need storage setup.", {
        playerName,
        passcode,
        authenticated: false,
        storage: ""
      });
      updateFlashcardAccountDomStatus("unavailable", PRACTICE_STATE.flashcardAccount.message);
      return false;
    }
    const sessionToken = captureLearnerSession(playerName, data.account);
    setFlashcardAccountStatus("synced", data.account?.created ? `Created and signed in as ${playerName}.` : `Signed in as ${playerName}.`, {
      playerName,
      passcode,
      sessionToken,
      authenticated: true,
      storage: data.storage || "",
      created: !!data.account?.created,
      lastSyncedAt: Date.now()
    });
    updateFlashcardAccountDomStatus("synced", PRACTICE_STATE.flashcardAccount.message);
    return true;
  } catch (err) {
    const message = err?.message || "Learner account could not be reached.";
    setFlashcardAccountStatus("error", message, {
      playerName,
      passcode,
      authenticated: false
    });
    updateFlashcardAccountDomStatus("error", message);
    if (options.alert !== false) alert(message);
    return false;
  }
}

async function recoverLearnerPasscodeOnline(options = {}) {
  const playerName = sanitizePracticePlayerName(getPracticePlayerNameFromModal());
  const recoveryKey = String(document.querySelector("#practiceModal [data-learner-recovery-key]")?.value || "").trim();
  const newPasscode = sanitizeFlashcardPasscode(document.querySelector("#practiceModal [data-learner-new-passcode]")?.value || "");
  const confirmedPasscode = sanitizeFlashcardPasscode(document.querySelector("#practiceModal [data-learner-confirm-passcode]")?.value || "");
  if (!playerName) {
    alert("Choose the learner whose passcode you want to reset.");
    return false;
  }
  if (!recoveryKey) {
    alert("Enter the separate owner recovery key.");
    document.querySelector("#practiceModal [data-learner-recovery-key]")?.focus();
    return false;
  }
  if (newPasscode.length < 8) {
    alert("Your new passcode must contain at least 8 characters.");
    document.querySelector("#practiceModal [data-learner-new-passcode]")?.focus();
    return false;
  }
  if (newPasscode !== confirmedPasscode) {
    alert("The two new passcodes do not match.");
    document.querySelector("#practiceModal [data-learner-confirm-passcode]")?.focus();
    return false;
  }
  updateFlashcardAccountDomStatus("syncing", `Resetting ${playerName}'s passcode...`);
  try {
    const data = await window.IVC_API.post("/api/learner-account", {
      action: "reset-passcode",
      playerName,
      adminKey: recoveryKey,
      newPasscode
    });
    if (data.configured === false) {
      throw new Error(data.message || "Owner account recovery is not configured.");
    }
    clearFlashcardPasscode(playerName);
    const signedIn = await authenticateLearnerAccountOnline({ playerName, passcode: newPasscode }, { alert: false });
    if (!signedIn) throw new Error("The passcode changed, but automatic sign-in failed. Sign in with the new passcode.");
    setFlashcardAccountStatus("synced", `Passcode reset for ${playerName}. Existing progress and leaderboard scores were preserved.`, {
      playerName,
      passcode: "",
      authenticated: true
    });
    updateFlashcardAccountDomStatus("synced", PRACTICE_STATE.flashcardAccount.message);
    const passcodeInput = document.querySelector("#practiceModal [data-flashcard-passcode]");
    if (passcodeInput) passcodeInput.value = "";
    document.querySelectorAll("#practiceModal [data-learner-recovery-key], #practiceModal [data-learner-new-passcode], #practiceModal [data-learner-confirm-passcode]").forEach(input => {
      input.value = "";
    });
    const panel = document.querySelector("#practiceModal [data-learner-recovery-panel]");
    if (panel) panel.hidden = true;
    const toggle = document.querySelector("#practiceModal [data-learner-recovery-toggle]");
    if (toggle) {
      toggle.textContent = "Forgot passcode?";
      toggle.setAttribute("aria-expanded", "false");
    }
    return true;
  } catch (err) {
    const message = err?.message || "The learner passcode could not be reset.";
    setFlashcardAccountStatus("error", message, {
      playerName,
      authenticated: false
    });
    updateFlashcardAccountDomStatus("error", message);
    if (options.alert !== false) alert(message);
    return false;
  }
}

function updateFlashcardAccountDomStatus(status, message) {
  const el = document.querySelector("#practiceModal [data-flashcard-account-status]");
  if (!el) return;
  el.className = status === "synced"
    ? "flashcardAccountStatus flashcardAccountStatus--good"
    : status === "error"
      ? "flashcardAccountStatus flashcardAccountStatus--bad"
      : "flashcardAccountStatus";
  el.textContent = message;
}

async function syncFlashcardProgressOnline(setup, options = {}) {
  const playerName = sanitizePracticePlayerName(setup?.playerName || "");
  const passcode = sanitizeFlashcardPasscode(setup?.passcode || "");
  const credentials = learnerCredentials(playerName, passcode);
  if (!playerName) {
    if (options.alert !== false) alert("Choose a learner or enter a name.");
    return false;
  }
  if (!credentials.sessionToken && passcode.length < 4) {
    if (options.alert !== false) alert("Enter a passcode of at least 4 characters.");
    return false;
  }
  setFlashcardAccountStatus("syncing", "Syncing online flashcard progress...", {
    playerName,
    passcode,
    authenticated: false
  });
  updateFlashcardAccountDomStatus("syncing", "Syncing online flashcard progress...");
  try {
    const data = await postFlashcardProgressOnline({
      action: "sync",
      ...credentials,
      cards: serializeFlashcardProgressCards(playerName)
    });
    if (data.configured === false) {
      setFlashcardAccountStatus("unavailable", data.message || "Online progress is not configured; this device will keep local progress.", {
        playerName,
        passcode,
        authenticated: false,
        storage: ""
      });
      updateFlashcardAccountDomStatus("unavailable", PRACTICE_STATE.flashcardAccount.message);
      return true;
    }
    mergeFlashcardProgressCards(playerName, data.cards || {}, data.deletedCardIds || []);
    const sessionToken = captureLearnerSession(playerName, data.account);
    setFlashcardAccountStatus("synced", data.account?.created ? "Learner account created and synced." : "Online progress synced.", {
      playerName,
      passcode,
      sessionToken,
      authenticated: true,
      storage: data.storage || "",
      created: !!data.account?.created,
      lastSyncedAt: Date.now()
    });
    updateFlashcardAccountDomStatus("synced", PRACTICE_STATE.flashcardAccount.message);
    return true;
  } catch (err) {
    const message = err?.message || "Online flashcard progress could not be reached.";
    setFlashcardAccountStatus("error", message, {
      playerName,
      passcode,
      authenticated: false
    });
    updateFlashcardAccountDomStatus("error", message);
    if (options.alert !== false) alert(message);
    return false;
  }
}

async function saveFlashcardProgressOnline(cardId, progress, game = getFlashcardState()) {
  const playerName = sanitizePracticePlayerName(game.playerName || "");
  const passcode = sanitizeFlashcardPasscode(game.passcode || getFlashcardAccountFor(playerName)?.passcode || "");
  const credentials = learnerCredentials(playerName, passcode);
  if (!playerName || (!credentials.sessionToken && passcode.length < 4)) return;
  try {
    const data = await postFlashcardProgressOnline({
      action: "update",
      ...credentials,
      cardId,
      progress
    });
    if (data.configured === false) return;
    const sessionToken = captureLearnerSession(playerName, data.account);
    setFlashcardAccountStatus("synced", "Online progress saved.", {
      playerName,
      passcode,
      sessionToken,
      authenticated: true,
      storage: data.storage || "",
      lastSyncedAt: Date.now()
    });
  } catch (err) {
    setFlashcardAccountStatus("error", err?.message || "Online progress could not be saved.", {
      playerName,
      passcode,
      authenticated: false
    });
  }
}

async function resetFlashcardProgressOnline(setup, cardIds) {
  const playerName = sanitizePracticePlayerName(setup?.playerName || "");
  const passcode = sanitizeFlashcardPasscode(setup?.passcode || "");
  const credentials = learnerCredentials(playerName, passcode);
  if (!playerName || (!credentials.sessionToken && passcode.length < 4)) return false;
  try {
    const data = await postFlashcardProgressOnline({
      action: "reset",
      ...credentials,
      cardIds
    });
    if (data.configured === false) return true;
    mergeFlashcardProgressCards(playerName, data.cards || {}, data.deletedCardIds || []);
    const sessionToken = captureLearnerSession(playerName, data.account);
    setFlashcardAccountStatus("synced", "Online progress reset.", {
      playerName,
      passcode,
      sessionToken,
      authenticated: true,
      storage: data.storage || "",
      lastSyncedAt: Date.now()
    });
    return true;
  } catch (err) {
    alert(err?.message || "Online progress could not be reset.");
    return false;
  }
}

function flashcardAnswerVariants(rawValue, options = {}) {
  const text = cleanText(rawValue || "");
  if (!text || text === "--" || text === "-") return [];
  const primary = options.imperative ? cleanText(text.split(/\s*;\s*/)[0] || "") : text;
  if (!primary || !primary.includes("/")) return primary ? [primary] : [];
  const sides = primary.split(/\s*\/\s*/).map(cleanText).filter(Boolean);
  if (sides.length !== 2) return sides;
  const leftWords = sides[0].split(/\s+/).filter(Boolean);
  const rightWords = sides[1].split(/\s+/).filter(Boolean);
  const prefix = leftWords.slice(0, -1);
  if (rightWords.length > 1) {
    if (leftWords[0] === rightWords[0]) return sides;
    const tail = rightWords.slice(1);
    return [
      [...leftWords, ...tail].join(" "),
      [...prefix, ...rightWords].join(" ")
    ];
  }
  if (!prefix.length) return sides;
  return [sides[0], [...prefix, rightWords[0]].join(" ")];
}

function parseFlashcardImperativeForms(verb) {
  const lines = (verb.imperative_raw || verb.imperative || []).map(cleanText).filter(Boolean);
  const fallback = verb.imperativeParsed || parseImperativeLines(verb.imperative || []);
  const positive = value => cleanText((value || "").split(/\s*;\s*/)[0] || "")
    .replace(/^[-—]\s*/, "")
    .trim();
  const splitCommandPairs = value => cleanText(value || "")
    .split(/\s+(?=[^\s;]+;\s*no\s+)/i)
    .map(cleanText)
    .filter(Boolean);
  const secondPersonPairs = splitCommandPairs(lines[1] || "");
  const thirdPersonPairs = splitCommandPairs(lines[2] || "");
  const thirdPersonTokens = cleanText(lines[2] || "").split(/\s+/).filter(Boolean);
  return {
    nosotros: positive(lines[0]) || fallback.nosotros || "",
    tu: positive(secondPersonPairs[0]) || positive(fallback.tu) || "",
    vosotros: positive(secondPersonPairs[1]) || positive(fallback.vosotros) || "",
    usted: (
      thirdPersonPairs.length >= 2 ? positive(thirdPersonPairs[0]) : thirdPersonTokens[0]
    ) || positive(fallback.usted) || "",
    ustedes: positive(thirdPersonPairs[1]) || (
      thirdPersonPairs.length < 2 && thirdPersonTokens.length > 1
        ? thirdPersonTokens[thirdPersonTokens.length - 1]
        : ""
    ) || positive(fallback.ustedes) || ""
  };
}

function getFlashcardTenseForms(verb, tenseKey) {
  const key = String(tenseKey || "");
  if (key === "imperative") {
    const parsed = parseFlashcardImperativeForms(verb);
    return FLASHCARD_IMPERATIVE_SPECS.flatMap(spec => {
      const variants = flashcardAnswerVariants(parsed[spec.slot] || "", { imperative: true });
      return variants.length ? [{
        answer: variants[0],
        variants,
        personLabel: spec.label,
        imperative: true
      }] : [];
    });
  }
  const tenseNumber = Number(key);
  const source = tenseNumber <= 7 ? verb.simple : verb.compound;
  const tableEntry = Object.entries(source || {}).find(([rawKey]) => extractTenseNumber(rawKey) === tenseNumber);
  const table = tableEntry?.[1];
  if (!table) return [];
  return FLASHCARD_PERSON_SPECS.flatMap(person => {
    const raw = table[person.tableKey]?.[person.index] || "";
    const variants = flashcardAnswerVariants(raw);
    return variants.length ? [{
      answer: variants[0],
      variants,
      personLabel: person.es,
      person,
      imperative: false
    }] : [];
  });
}

function buildFlashcardDeckRefs(deckId, selectedKeys) {
  const deck = getFlashcardDeck(deckId);
  const verbs = getInfinitiveGamePool(deck.listId);
  if (deck.cardType !== "cloze") {
    const reverse = deck.cardType === "verb-reverse";
    return verbs.map(verb => ({
      cardId: `${reverse ? "reverse" : "verb"}|${verb._key}`,
      verbKey: verb._key,
      tenseKey: "",
      cardType: deck.cardType
    }));
  }
  const keys = sanitizeFlashcardTenseKeys(selectedKeys);
  return verbs.flatMap(verb => keys.flatMap(tenseKey => (
    getFlashcardTenseForms(verb, tenseKey).length ? [{
      cardId: `cloze|${verb._key}|${tenseKey}`,
      verbKey: verb._key,
      tenseKey,
      cardType: "cloze"
    }] : []
  )));
}

function getFlashcardProgressRecord(cardId, playerName = "") {
  const raw = getFlashcardProgressCards(playerName)[cardId];
  return normalizeFlashcardProgressRecord(raw);
}

function getFlashcardDeckStats(refs, now = Date.now(), playerName = "") {
  return (refs || []).reduce((stats, ref) => {
    const progress = getFlashcardProgressRecord(ref.cardId, playerName);
    if (!progress?.reps) {
      stats.newCount += 1;
      return stats;
    }
    stats.learnedCount += 1;
    if (progress.dueAt <= now) stats.dueCount += 1;
    if (
      progress.lapses > 0 ||
      progress.ease < 2.35 ||
      progress.lastRating === "again" ||
      progress.lastRating === "hard"
    ) {
      stats.difficultCount += 1;
    }
    return stats;
  }, {
    totalCount: refs?.length || 0,
    newCount: 0,
    learnedCount: 0,
    dueCount: 0,
    difficultCount: 0
  });
}

function flashcardRecordDifficultyScore(progress) {
  if (!progress) return 0;
  const ratingBoost = progress.lastRating === "again" ? 4 : progress.lastRating === "hard" ? 2 : 0;
  return (progress.lapses * 3) + Math.max(0, (2.5 - progress.ease) * 4) + ratingBoost;
}

function flashcardDifficultyScore(ref, playerName = "") {
  return flashcardRecordDifficultyScore(getFlashcardProgressRecord(ref.cardId, playerName));
}

function selectFlashcardSessionRefs(refs, sessionSize, seedText, playerName = "") {
  const now = Date.now();
  const due = [];
  const unseen = [];
  const future = [];
  (refs || []).forEach(ref => {
    const progress = getFlashcardProgressRecord(ref.cardId, playerName);
    if (!progress?.reps) {
      unseen.push(ref);
    } else if (progress.dueAt <= now) {
      due.push(ref);
    } else {
      future.push(ref);
    }
  });
  due.sort((a, b) => {
    const difficulty = flashcardDifficultyScore(b, playerName) - flashcardDifficultyScore(a, playerName);
    if (difficulty) return difficulty;
    return (getFlashcardProgressRecord(a.cardId, playerName)?.dueAt || 0) -
      (getFlashcardProgressRecord(b.cardId, playerName)?.dueAt || 0);
  });
  const orderedNew = deterministicShuffle(unseen, `flashcards-v${FLASHCARD_VERSION}:${seedText}`);
  future.sort((a, b) => {
    const dueDiff = (getFlashcardProgressRecord(a.cardId, playerName)?.dueAt || 0) -
      (getFlashcardProgressRecord(b.cardId, playerName)?.dueAt || 0);
    return dueDiff || flashcardDifficultyScore(b, playerName) - flashcardDifficultyScore(a, playerName);
  });
  return [...due, ...orderedNew, ...future].slice(0, sanitizeFlashcardSessionSizeForMax(sessionSize, refs?.length || 0));
}

function getFlashcardExamplePairs(verb) {
  if (FLASHCARD_EXAMPLE_PAIR_CACHE.has(verb._key)) {
    return FLASHCARD_EXAMPLE_PAIR_CACHE.get(verb._key);
  }
  const pairs = [];
  (verb.extras?.related || []).forEach(line => {
    cleanText(line).split(/\s*;\s*/).map(cleanText).filter(Boolean).forEach(chunk => {
      const parts = chunk.split(/\s+-\s+/).map(cleanText).filter(Boolean);
      if (parts.length < 2) return;
      for (let idx = 0; idx + 1 < parts.length; idx += 2) {
        const es = parts[idx];
        const en = parts[idx + 1];
        const spanishWords = es.match(/\p{L}+/gu) || [];
        const englishWords = en.match(/\p{L}+/gu) || [];
        if (spanishWords.length < 3 || englishWords.length < 2) continue;
        pairs.push({ es, en });
      }
    });
  });
  FLASHCARD_EXAMPLE_PAIR_CACHE.set(verb._key, pairs);
  return pairs;
}

function matchFlashcardPhrase(sentence, phrase) {
  const value = cleanText(phrase || "");
  if (!value) return null;
  const pattern = escapeRegExp(value).replace(/\s+/g, "\\s+");
  const rx = new RegExp(`(^|[^\\p{L}])(${pattern})(?=$|[^\\p{L}])`, "iu");
  const match = rx.exec(sentence);
  if (!match) return null;
  const start = match.index + match[1].length;
  return { start, end: start + match[2].length, matched: match[2] };
}

function findFlashcardTranslatedExample(verb, forms) {
  const searchableForms = (forms || [])
    .flatMap(form => form.variants.map(variant => ({ form, variant })))
    .sort((a, b) => b.variant.length - a.variant.length);
  for (const pair of getFlashcardExamplePairs(verb)) {
    for (const candidate of searchableForms) {
      const match = matchFlashcardPhrase(pair.es, candidate.variant);
      if (!match) continue;
      return {
        answer: match.matched,
        personLabel: candidate.form.personLabel,
        spanish: pair.es,
        clozeSpanish: `${pair.es.slice(0, match.start)}____${pair.es.slice(match.end)}`,
        english: pair.en,
        source: "translated example"
      };
    }
  }
  return null;
}

function getFlashcardEnglishAction(verb) {
  let meaning = formatInfinitiveGameMeaning(verb)
    .replace(/^to\s+/i, "")
    .replace(/\([^)]*\)/g, "")
    .trim();
  meaning = cleanText(meaning.split(/\s*(?:[,;/]|\bor\b)\s*/i)[0] || meaning);
  return meaning || "perform this action";
}

function adaptFlashcardReflexiveEnglish(action, personLabel) {
  const reflexiveByPerson = {
    yo: "myself",
    "tú": "yourself",
    "él": "himself",
    nosotros: "ourselves",
    vosotros: "yourselves",
    ellos: "themselves",
    usted: "yourself",
    ustedes: "yourselves"
  };
  const reflexive = reflexiveByPerson[personLabel] || "oneself";
  return String(action || "").replace(/\boneself\b/gi, reflexive);
}

function capitalizeFlashcardText(value) {
  const text = String(value || "");
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
}

function flashcardPresentEnglish(person, action) {
  if (/^be(?:\s|$)/i.test(action)) {
    return `${capitalizeFlashcardText(person.en)} ${person.bePresent}${action.slice(2)}`;
  }
  const helper = person.index === 2 && person.number === "sg" ? "does" : "do";
  return `${capitalizeFlashcardText(person.en)} ${helper} ${action}`;
}

function flashcardPreteriteEnglish(person, action) {
  if (/^be(?:\s|$)/i.test(action)) {
    return `${person.en} ${person.bePast}${action.slice(2)}`;
  }
  return `${person.en} did ${action}`;
}

function buildSpecialGeneratedFlashcardSentence(verb, tenseKey, form) {
  const verbKey = normalize(verb?.infinitive || "");
  const answer = form.answer;
  if (verbKey === "haber") {
    const special = {
      "1": {
        spanish: `Él ${answer} terminado.`,
        clozeSpanish: "Él ____ terminado.",
        english: "He has finished."
      },
      "2": {
        spanish: `Antes, él ${answer} terminado.`,
        clozeSpanish: "Antes, él ____ terminado.",
        english: "He had finished before."
      },
      "3": {
        spanish: `Apenas él ${answer} terminado, salió.`,
        clozeSpanish: "Apenas él ____ terminado, salió.",
        english: "As soon as he had finished, he left."
      },
      "4": {
        spanish: `Para mañana, él ${answer} terminado.`,
        clozeSpanish: "Para mañana, él ____ terminado.",
        english: "By tomorrow, he will have finished."
      },
      "5": {
        spanish: `En otras circunstancias, él ${answer} terminado.`,
        clozeSpanish: "En otras circunstancias, él ____ terminado.",
        english: "In other circumstances, he would have finished."
      },
      "6": {
        spanish: `Es posible que él ${answer} terminado.`,
        clozeSpanish: "Es posible que él ____ terminado.",
        english: "It is possible that he has finished."
      },
      "7": {
        spanish: `Querían que él ${answer} terminado.`,
        clozeSpanish: "Querían que él ____ terminado.",
        english: "They wanted him to have finished."
      },
      "8": {
        spanish: `Hasta ahora, ${answer} cambios.`,
        clozeSpanish: "Hasta ahora, ____ cambios.",
        english: "Up to now, there have been changes."
      },
      "9": {
        spanish: `Para entonces, ya ${answer} cambios.`,
        clozeSpanish: "Para entonces, ya ____ cambios.",
        english: "By then, there had already been changes."
      },
      "10": {
        spanish: `Apenas ${answer} cambios, continuó la historia.`,
        clozeSpanish: "Apenas ____ cambios, continuó la historia.",
        english: "As soon as there had been changes, the story continued."
      },
      "11": {
        spanish: `Para mañana, ya ${answer} cambios.`,
        clozeSpanish: "Para mañana, ya ____ cambios.",
        english: "By tomorrow, there will have been changes."
      },
      "12": {
        spanish: `En otras circunstancias, ${answer} cambios.`,
        clozeSpanish: "En otras circunstancias, ____ cambios.",
        english: "In other circumstances, there would have been changes."
      },
      "13": {
        spanish: `Es posible que ya ${answer} cambios.`,
        clozeSpanish: "Es posible que ya ____ cambios.",
        english: "It is possible that there have already been changes."
      },
      "14": {
        spanish: `Ojalá que ${answer} cambios antes.`,
        clozeSpanish: "Ojalá que ____ cambios antes.",
        english: "If only there had been changes earlier."
      },
      imperative: {
        spanish: `${capitalizeFlashcardText(answer)} paciencia.`,
        clozeSpanish: "____ paciencia.",
        english: "Let there be patience."
      }
    }[String(tenseKey)];
    return special ? {
      answer,
      personLabel: tenseKey === "imperative" ? "usted" : "él",
      ...special
    } : null;
  }
  if (verbKey === "gustar") {
    const special = {
      "1": ["A Ana le {{answer}} esta idea.", "Ana likes this idea."],
      "2": ["Antes, a Ana le {{answer}} esta idea.", "Ana used to like this idea."],
      "3": ["Ayer, a Ana le {{answer}} esta idea.", "Ana liked this idea yesterday."],
      "4": ["Mañana, a Ana le {{answer}} esta idea.", "Ana will like this idea tomorrow."],
      "5": ["En esa situación, a Ana le {{answer}} esta idea.", "Ana would like this idea in that situation."],
      "6": ["Es importante que a Ana le {{answer}} esta idea.", "It is important that Ana like this idea."],
      "7": ["Querían que a Ana le {{answer}} esta idea.", "They wanted Ana to like this idea."],
      "8": ["Hasta ahora, a Ana le {{answer}} esta idea.", "Up to now, Ana has liked this idea."],
      "9": ["Para entonces, a Ana ya le {{answer}} esta idea.", "By then, Ana had already liked this idea."],
      "10": ["Apenas a Ana le {{answer}} la idea, sonrió.", "As soon as Ana had liked the idea, she smiled."],
      "11": ["Para mañana, a Ana ya le {{answer}} esta idea.", "By tomorrow, Ana will have liked this idea."],
      "12": ["En otras circunstancias, a Ana le {{answer}} esta idea.", "In other circumstances, Ana would have liked this idea."],
      "13": ["Es posible que a Ana le {{answer}} esta idea.", "It is possible that Ana has liked this idea."],
      "14": ["Ojalá que a Ana le {{answer}} la idea antes.", "If only Ana had liked the idea earlier."],
      imperative: ["¡Que le {{answer}} esta idea!", "May he or she like this idea!"]
    }[String(tenseKey)];
    if (!special) return null;
    return {
      answer,
      personLabel: tenseKey === "imperative" ? "usted" : "él",
      spanish: special[0].replace("{{answer}}", answer),
      clozeSpanish: special[0].replace("{{answer}}", "____"),
      english: special[1]
    };
  }
  return null;
}

function buildGeneratedFlashcardSentence(verb, tenseKey, form) {
  const special = buildSpecialGeneratedFlashcardSentence(verb, tenseKey, form);
  if (special) {
    return {
      ...special,
      source: "generated practice sentence"
    };
  }
  const action = adaptFlashcardReflexiveEnglish(getFlashcardEnglishAction(verb), form.personLabel);
  const actionInfinitive = `to ${action}`;
  const answer = form.answer;
  if (tenseKey === "imperative") {
    return {
      answer,
      personLabel: form.personLabel,
      spanish: `Por favor, ${answer} ahora.`,
      clozeSpanish: "Por favor, ____ ahora.",
      english: `Please ${action} now.`,
      source: "generated practice sentence"
    };
  }
  const person = form.person || FLASHCARD_PERSON_SPECS[0];
  const es = person.es;
  const en = person.en;
  const enStart = capitalizeFlashcardText(en);
  const generated = {
    "1": {
      spanish: `${es} ${answer}.`,
      clozeSpanish: `${es} ____.`,
      english: `${flashcardPresentEnglish(person, action)}.`
    },
    "2": {
      spanish: `Antes, ${es} ${answer} a menudo.`,
      clozeSpanish: `Antes, ${es} ____ a menudo.`,
      english: `${enStart} used to ${action} often.`
    },
    "3": {
      spanish: `Ayer, ${es} ${answer}.`,
      clozeSpanish: `Ayer, ${es} ____.`,
      english: `Yesterday, ${flashcardPreteriteEnglish(person, action)}.`
    },
    "4": {
      spanish: `Mañana, ${es} ${answer}.`,
      clozeSpanish: `Mañana, ${es} ____.`,
      english: `Tomorrow, ${en} will ${action}.`
    },
    "5": {
      spanish: `En esa situación, ${es} ${answer}.`,
      clozeSpanish: `En esa situación, ${es} ____.`,
      english: `In that situation, ${en} would ${action}.`
    },
    "6": {
      spanish: `Es importante que ${es} ${answer}.`,
      clozeSpanish: `Es importante que ${es} ____.`,
      english: `It is important that ${en} ${action}.`
    },
    "7": {
      spanish: `Querían que ${es} ${answer}.`,
      clozeSpanish: `Querían que ${es} ____.`,
      english: `They wanted ${person.objectEn} to ${action}.`
    },
    "8": {
      spanish: `Hasta ahora, ${es} ${answer}.`,
      clozeSpanish: `Hasta ahora, ${es} ____.`,
      english: `Up to now, ${en} ${person.have} completed the action "${actionInfinitive}".`
    },
    "9": {
      spanish: `Para entonces, ${es} ya ${answer}.`,
      clozeSpanish: `Para entonces, ${es} ya ____.`,
      english: `By then, ${en} had already completed the action "${actionInfinitive}".`
    },
    "10": {
      spanish: `Apenas ${es} ${answer}, continuó la historia.`,
      clozeSpanish: `Apenas ${es} ____, continuó la historia.`,
      english: `As soon as ${en} had completed the action "${actionInfinitive}", the story continued.`
    },
    "11": {
      spanish: `Para mañana, ${es} ya ${answer}.`,
      clozeSpanish: `Para mañana, ${es} ya ____.`,
      english: `By tomorrow, ${en} will have completed the action "${actionInfinitive}".`
    },
    "12": {
      spanish: `En otras circunstancias, ${es} ${answer}.`,
      clozeSpanish: `En otras circunstancias, ${es} ____.`,
      english: `In other circumstances, ${en} would have completed the action "${actionInfinitive}".`
    },
    "13": {
      spanish: `Es posible que ${es} ya ${answer}.`,
      clozeSpanish: `Es posible que ${es} ya ____.`,
      english: `It is possible that ${en} ${person.have} already completed the action "${actionInfinitive}".`
    },
    "14": {
      spanish: `Ojalá que ${es} ${answer} antes.`,
      clozeSpanish: `Ojalá que ${es} ____ antes.`,
      english: `If only ${en} had completed the action "${actionInfinitive}" earlier.`
    }
  }[String(tenseKey)];
  return {
    answer,
    personLabel: form.personLabel,
    ...(generated || {
      spanish: `${es} ${answer}.`,
      clozeSpanish: `${es} ____.`,
      english: `${enStart}: ${formatInfinitiveGameMeaning(verb)}.`
    }),
    source: "generated practice sentence"
  };
}

function buildFlashcard(ref) {
  const verb = findVerbByKey(ref.verbKey);
  if (!verb) return null;
  if (ref.cardType !== "cloze") {
    return {
      ...ref,
      infinitive: cleanText(verb.infinitive || ""),
      meaning: formatInfinitiveGameMeaning(verb),
      displayNumber: getDisplayVerbNumber(verb)
    };
  }
  const forms = getFlashcardTenseForms(verb, ref.tenseKey);
  if (!forms.length) return null;
  const translated = findFlashcardTranslatedExample(verb, forms);
  const specialVerb = ["haber", "gustar"].includes(normalize(verb.infinitive || ""));
  const fallbackForm = ref.tenseKey === "imperative"
    ? (forms.find(form => form.personLabel === "usted") || forms[0])
    : specialVerb
    ? (forms.find(form => form.personLabel === "él") || forms[0])
    : forms[hashStringSeed(ref.cardId) % forms.length];
  return {
    ...ref,
    infinitive: cleanText(verb.infinitive || ""),
    meaning: formatInfinitiveGameMeaning(verb),
    displayNumber: getDisplayVerbNumber(verb),
    tenseLabel: TENSE_SELECTION_LABELS[ref.tenseKey] || ref.tenseKey,
    ...(translated || buildGeneratedFlashcardSentence(verb, ref.tenseKey, fallbackForm))
  };
}

function renderFlashcardDeckOptions(selectedDeckId) {
  return getOrderedFlashcardDecks().map(deck => `
    <label class="practiceOption flashcardDeckOption">
      <input
        type="radio"
        name="flashcardDeck"
        data-flashcard-deck="${escapeHtml(deck.id)}"
        ${selectedDeckId === deck.id ? "checked" : ""}
      >
      <span>
        <strong>${escapeHtml(deck.label)}</strong>
        <small>${escapeHtml(deck.description)}</small>
      </span>
    </label>
  `).join("");
}

function renderFlashcardDeckSelectOptions(selectedDeckId) {
  return getOrderedFlashcardDecks().map(deck => `
    <option value="${escapeHtml(deck.id)}" ${selectedDeckId === deck.id ? "selected" : ""}>${escapeHtml(deck.label)}</option>
  `).join("");
}

function renderFlashcardTenseOptions(selectedKeys) {
  const selected = new Set(sanitizeFlashcardTenseKeys(selectedKeys));
  return FLASHCARD_CLOZE_TENSE_KEYS.map(key => `
    <label class="practiceOption">
      <input type="checkbox" data-flashcard-tense="${escapeHtml(key)}" ${selected.has(key) ? "checked" : ""}>
      <span>${escapeHtml(TENSE_SELECTION_LABELS[key] || key)}</span>
    </label>
  `).join("");
}

function renderFlashcardSessionSizeOptions(selectedSize, maxCards = FLASHCARD_SESSION_SIZE_MAX) {
  const max = getFlashcardSessionSizeMax(maxCards);
  const size = sanitizeFlashcardSessionSizeForMax(selectedSize, max);
  return `
    <div class="flashcardSessionSizeControl">
      <input
        type="range"
        min="${FLASHCARD_SESSION_SIZE_MIN}"
        max="${max}"
        step="${FLASHCARD_SESSION_SIZE_STEP}"
        value="${size}"
        data-flashcard-session-size
        aria-label="Cards in this session"
      >
      <input
        class="practiceTextInput"
        type="number"
        min="${FLASHCARD_SESSION_SIZE_MIN}"
        max="${max}"
        step="${FLASHCARD_SESSION_SIZE_STEP}"
        value="${size}"
        data-flashcard-session-size-number
        aria-label="Cards in this session"
      >
      <span class="flashcardSessionSizeValue" data-flashcard-session-size-label>${size} cards</span>
      <small class="flashcardSessionSizeMax">Max ${max}</small>
    </div>
  `;
}

function getFlashcardSetupFromModal() {
  const current = getFlashcardState();
  const deckId = getFlashcardDeck(
    document.querySelector("#practiceModal input[data-flashcard-deck]:checked")?.dataset.flashcardDeck ||
    document.querySelector("#practiceModal [data-flashcard-progress-deck]")?.value ||
    current.deckId
  ).id;
  const checkedTenses = Array.from(document.querySelectorAll("#practiceModal input[data-flashcard-tense]:checked"))
    .map(input => input.dataset.flashcardTense || "");
  const selectedKeys = checkedTenses.length
    ? sanitizeFlashcardTenseKeys(checkedTenses)
    : sanitizeFlashcardTenseKeys(current.selectedKeys);
  const sessionControl = document.querySelector("#practiceModal [data-flashcard-session-size]");
  const sessionSize = sanitizeFlashcardSessionSizeForMax(
    sessionControl?.value || current.sessionSize,
    Number(sessionControl?.max) || FLASHCARD_SESSION_SIZE_MAX
  );
  const hasPlayerControls = !!document.querySelector("#practiceModal input[data-practice-player-preset]");
  const playerName = hasPlayerControls
    ? getPracticePlayerNameFromModal()
    : sanitizePracticePlayerName(current.playerName || loadPracticePlayerName());
  const passcode = getFlashcardPasscodeFromModal() ||
    sanitizeFlashcardPasscode(current.passcode) ||
    loadFlashcardPasscode(playerName);
  return { deckId, selectedKeys, sessionSize, playerName, passcode };
}

function renderFlashcardSetup(options = {}) {
  const current = getFlashcardState();
  const deckId = getFlashcardDeck(options.deckId || current.deckId).id;
  const deck = getFlashcardDeck(deckId);
  const selectedKeys = sanitizeFlashcardTenseKeys(options.selectedKeys || current.selectedKeys);
  const refs = buildFlashcardDeckRefs(deckId, selectedKeys);
  const sessionMax = getFlashcardSessionSizeMax(refs.length);
  const sessionSize = sanitizeFlashcardSessionSizeForMax(options.sessionSize || current.sessionSize, sessionMax);
  const playerName = sanitizePracticePlayerName(
    options.playerName ||
    current.playerName ||
    PRACTICE_STATE.playerName ||
    loadPracticePlayerName()
  );
  const passcode = sanitizeFlashcardPasscode(
    options.passcode ||
    current.passcode ||
    getFlashcardAccountFor(playerName)?.passcode ||
    loadFlashcardPasscode(playerName)
  );
  PRACTICE_STATE.playerName = playerName ? savePracticePlayerName(playerName) : "";
  PRACTICE_STATE.flashcards = defaultFlashcardState({ deckId, selectedKeys, sessionSize, playerName, passcode });
  const game = getFlashcardState();
  saveFlashcardSettings(game);
  const stats = getFlashcardDeckStats(refs, Date.now(), playerName);
  const playerMeta = playerName || "Choose learner";
  const tensePanel = deck.cardType === "cloze" ? `
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Tenses</div>
      <div class="practiceOptionsGrid">${renderFlashcardTenseOptions(selectedKeys)}</div>
      <div class="practiceTypingHint">Each selected tense adds one stable card per verb. Translated examples are used when they match reliably; otherwise a tense-aware practice sentence is supplied.</div>
    </div>
  ` : "";
  const body = `
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Learner profile</div>
      ${renderPracticePlayerControls(playerName)}
      ${renderFlashcardAccountControls(playerName, passcode)}
      <div class="practiceActions">
        <button type="button" class="practiceSecondaryBtn" data-flashcard-profile-refresh>Load learner progress</button>
      </div>
      <div class="practiceTypingHint">First use creates the learner account. After that, the same passcode is needed to load or save online flashcard progress.</div>
    </div>
    <div class="practicePanel flashcardIntroPanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Adaptive study</div>
      <div class="flashcardIntroText">Rate each answer Again, Hard, Good, or Easy. Difficult cards return sooner, while well-known cards are spaced further apart.</div>
      <div class="flashcardStatsGrid">
        <div><span>Cards</span><strong>${stats.totalCount}</strong></div>
        <div><span>Due</span><strong>${stats.dueCount}</strong></div>
        <div><span>New</span><strong>${stats.newCount}</strong></div>
        <div><span>Difficult</span><strong>${stats.difficultCount}</strong></div>
      </div>
    </div>
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Card set</div>
      <div class="practiceOptionsGrid practiceOptionsGrid--two">${renderFlashcardDeckOptions(deckId)}</div>
    </div>
    ${tensePanel}
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Session size</div>
      <div class="practiceOptionsGrid">${renderFlashcardSessionSizeOptions(sessionSize, sessionMax)}</div>
    </div>
    <div class="practiceActions practiceActions--primary">
      <button type="button" class="practiceActionBtn" data-flashcard-start>Study ${sessionSize} cards</button>
    </div>
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-flashcard-progress>Progress &amp; difficult verbs</button>
      ${stats.learnedCount ? `<button type="button" class="practiceSecondaryBtn" data-flashcard-reset>Reset this deck's progress</button>` : ""}
      <button type="button" class="practiceSecondaryBtn" data-practice-setup>Conjugation practice</button>
      <button type="button" class="practiceSecondaryBtn" data-flashcard-infinitive-game>Infinitive recall</button>
    </div>
  `;
  showPracticeModal(
    "Adaptive flashcard setup",
    `${playerMeta} · ${deck.label} · ${stats.totalCount} cards`,
    body
  );
}

function buildFlashcardProgressRows(refs, playerName) {
  const now = Date.now();
  const byVerb = new Map();
  (refs || []).forEach(ref => {
    const verb = findVerbByKey(ref.verbKey);
    if (!verb) return;
    if (!byVerb.has(ref.verbKey)) {
      byVerb.set(ref.verbKey, {
        verbKey: ref.verbKey,
        infinitive: cleanText(verb.infinitive || ""),
        meaning: formatInfinitiveGameMeaning(verb),
        displayNumber: getDisplayVerbNumber(verb),
        cardCount: 0,
        reviewedCardCount: 0,
        reviews: 0,
        lapses: 0,
        dueCount: 0,
        easeTotal: 0,
        intervalTotal: 0,
        difficultyTotal: 0,
        lastReviewedAt: 0,
        lastRating: ""
      });
    }
    const row = byVerb.get(ref.verbKey);
    row.cardCount += 1;
    const progress = getFlashcardProgressRecord(ref.cardId, playerName);
    if (!progress?.reps) return;
    row.reviewedCardCount += 1;
    row.reviews += progress.reps;
    row.lapses += progress.lapses;
    row.dueCount += progress.dueAt <= now ? 1 : 0;
    row.easeTotal += progress.ease;
    row.intervalTotal += progress.intervalDays;
    row.difficultyTotal += flashcardRecordDifficultyScore(progress);
    if (progress.lastReviewedAt >= row.lastReviewedAt) {
      row.lastReviewedAt = progress.lastReviewedAt;
      row.lastRating = progress.lastRating;
    }
  });
  return Array.from(byVerb.values()).map(row => ({
    ...row,
    difficultyScore: row.reviewedCardCount
      ? Math.min(100, Math.round((row.difficultyTotal / row.reviewedCardCount) * 12))
      : null,
    averageEase: row.reviewedCardCount ? row.easeTotal / row.reviewedCardCount : 0,
    averageInterval: row.reviewedCardCount ? row.intervalTotal / row.reviewedCardCount : 0
  }));
}

const FLASHCARD_PROGRESS_SORT_COLUMNS = {
  rank: { label: "Rank", defaultDirection: "desc" },
  verb: { label: "Verb", defaultDirection: "asc" },
  english: { label: "English", defaultDirection: "asc" },
  studied: { label: "Cards studied", defaultDirection: "desc" },
  reviews: { label: "Reviews", defaultDirection: "desc" },
  lapses: { label: "Lapses", defaultDirection: "desc" },
  due: { label: "Due", defaultDirection: "desc" },
  difficulty: { label: "Difficulty", defaultDirection: "desc" },
  lastRating: { label: "Last rating", defaultDirection: "desc" }
};

function normalizeFlashcardProgressSort(value) {
  const raw = cleanText(value || "");
  if (raw === "hardest") return "difficulty-desc";
  if (raw === "easiest") return "difficulty-asc";
  if (raw === "most-reviewed") return "reviews-desc";
  if (raw === "alphabetical") return "verb-asc";
  const [column, direction] = raw.split("-");
  const safeColumn = FLASHCARD_PROGRESS_SORT_COLUMNS[column] ? column : "difficulty";
  const safeDirection = direction === "asc" || direction === "desc"
    ? direction
    : FLASHCARD_PROGRESS_SORT_COLUMNS[safeColumn].defaultDirection;
  return `${safeColumn}-${safeDirection}`;
}

function getFlashcardProgressSortParts(sortMode) {
  const normalized = normalizeFlashcardProgressSort(sortMode);
  const idx = normalized.lastIndexOf("-");
  return {
    column: normalized.slice(0, idx),
    direction: normalized.slice(idx + 1)
  };
}

function nextFlashcardProgressSort(currentSort, column) {
  const safeColumn = FLASHCARD_PROGRESS_SORT_COLUMNS[column] ? column : "difficulty";
  const current = getFlashcardProgressSortParts(currentSort);
  const direction = current.column === safeColumn
    ? (current.direction === "asc" ? "desc" : "asc")
    : FLASHCARD_PROGRESS_SORT_COLUMNS[safeColumn].defaultDirection;
  return `${safeColumn}-${direction}`;
}

function renderFlashcardProgressSortHeader(column, currentSort) {
  const spec = FLASHCARD_PROGRESS_SORT_COLUMNS[column];
  const current = getFlashcardProgressSortParts(currentSort);
  const active = current.column === column;
  const nextSort = nextFlashcardProgressSort(currentSort, column);
  const indicator = active ? (current.direction === "asc" ? "^" : "v") : "";
  const ariaSort = active
    ? (current.direction === "asc" ? "ascending" : "descending")
    : "none";
  return `
    <th aria-sort="${ariaSort}">
      <button type="button" class="flashcardProgressSortBtn" data-flashcard-progress-sort="${escapeHtml(nextSort)}">
        <span>${escapeHtml(spec.label)}</span>
        ${indicator ? `<span class="flashcardProgressSortMark">${indicator}</span>` : ""}
      </button>
    </th>
  `;
}

function sortFlashcardProgressRows(rows, sortMode) {
  const { column, direction } = getFlashcardProgressSortParts(sortMode);
  const multiplier = direction === "asc" ? 1 : -1;
  const alpha = (a, b) => a.infinitive.localeCompare(b.infinitive, "es");
  const text = (a, b, field) => cleanText(a[field] || "").localeCompare(cleanText(b[field] || ""), "es");
  const numeric = (a, b, getter) => (getter(a) - getter(b));
  const emptyLast = (aEmpty, bEmpty) => Number(aEmpty) - Number(bEmpty);
  const reviewedFirst = (a, b) =>
    Number(b.reviewedCardCount > 0) - Number(a.reviewedCardCount > 0);
  const ratingWeight = row => ({ again: 1, hard: 2, good: 3, easy: 4 }[row.lastRating] || 0);
  const base = (a, b) => alpha(a, b);
  return [...(rows || [])].sort((a, b) => {
    let diff = 0;
    if (column === "verb") {
      diff = text(a, b, "infinitive");
    } else if (column === "english") {
      diff = text(a, b, "meaning");
    } else if (column === "studied") {
      diff = numeric(a, b, row => row.reviewedCardCount) ||
        numeric(a, b, row => row.cardCount);
    } else if (column === "reviews") {
      diff = numeric(a, b, row => row.reviews);
    } else if (column === "lapses") {
      diff = numeric(a, b, row => row.lapses);
    } else if (column === "due") {
      diff = numeric(a, b, row => row.dueCount);
    } else if (column === "lastRating") {
      const gate = emptyLast(!ratingWeight(a), !ratingWeight(b));
      if (gate) return gate;
      diff = numeric(a, b, ratingWeight);
    } else {
      const gate = reviewedFirst(a, b) ||
        emptyLast(a.difficultyScore == null, b.difficultyScore == null);
      if (gate) return gate;
      diff = numeric(a, b, row => Number(row.difficultyScore) || 0) ||
        numeric(a, b, row => row.lapses) ||
        numeric(a, b, row => row.reviews);
    }
    return diff ? diff * multiplier : base(a, b);
  });
}

function flashcardDifficultyLabel(row) {
  if (!row.reviewedCardCount) return { label: "New", level: "new" };
  const score = Math.max(0, Number(row.difficultyScore) || 0);
  if (score >= 60) return { label: `High · ${score}`, level: "high" };
  if (score >= 25) return { label: `Medium · ${score}`, level: "medium" };
  return { label: `Low · ${score}`, level: "low" };
}

function renderFlashcardProgressTable(rows, progressSort) {
  const body = (rows || []).map((row, index) => {
    const difficulty = flashcardDifficultyLabel(row);
    const lastRating = row.lastRating
      ? `${row.lastRating.charAt(0).toUpperCase()}${row.lastRating.slice(1)}`
      : "—";
    return `
      <tr>
        <td>${index + 1}</td>
        <td>
          <strong>${escapeHtml(row.infinitive)}</strong>
          <small>#${escapeHtml(row.displayNumber)}</small>
        </td>
        <td>${escapeHtml(row.meaning)}</td>
        <td>${row.reviewedCardCount}/${row.cardCount}</td>
        <td>${row.reviews}</td>
        <td>${row.lapses}</td>
        <td>${row.dueCount}</td>
        <td><span class="flashcardDifficulty flashcardDifficulty--${difficulty.level}">${escapeHtml(difficulty.label)}</span></td>
        <td>${escapeHtml(lastRating)}</td>
      </tr>
    `;
  }).join("");
  return `
    <div class="flashcardProgressTableWrap">
      <table class="flashcardProgressTable">
        <thead>
          <tr>
            ${renderFlashcardProgressSortHeader("rank", progressSort)}
            ${renderFlashcardProgressSortHeader("verb", progressSort)}
            ${renderFlashcardProgressSortHeader("english", progressSort)}
            ${renderFlashcardProgressSortHeader("studied", progressSort)}
            ${renderFlashcardProgressSortHeader("reviews", progressSort)}
            ${renderFlashcardProgressSortHeader("lapses", progressSort)}
            ${renderFlashcardProgressSortHeader("due", progressSort)}
            ${renderFlashcardProgressSortHeader("difficulty", progressSort)}
            ${renderFlashcardProgressSortHeader("lastRating", progressSort)}
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  `;
}

function renderFlashcardProgressView(options = {}) {
  const current = getFlashcardState();
  const deckId = getFlashcardDeck(options.deckId || current.deckId).id;
  const deck = getFlashcardDeck(deckId);
  const selectedKeys = sanitizeFlashcardTenseKeys(options.selectedKeys || current.selectedKeys);
  const refs = buildFlashcardDeckRefs(deckId, selectedKeys);
  const sessionSize = sanitizeFlashcardSessionSizeForMax(options.sessionSize || current.sessionSize, refs.length);
  const playerName = sanitizePracticePlayerName(options.playerName || current.playerName);
  const passcode = sanitizeFlashcardPasscode(
    options.passcode ||
    current.passcode ||
    getFlashcardAccountFor(playerName)?.passcode ||
    loadFlashcardPasscode(playerName)
  );
  const playerMeta = playerName || "Choose learner";
  const progressSort = normalizeFlashcardProgressSort(options.progressSort || current.progressSort);
  PRACTICE_STATE.flashcards = defaultFlashcardState({
    mode: "progress",
    deckId,
    selectedKeys,
    sessionSize,
    playerName,
    passcode,
    progressSort
  });
  saveFlashcardSettings(getFlashcardState());
  const stats = getFlashcardDeckStats(refs, Date.now(), playerName);
  const rows = sortFlashcardProgressRows(buildFlashcardProgressRows(refs, playerName), progressSort);
  const difficultVerbCount = rows.filter(row =>
    row.reviewedCardCount > 0 && (Number(row.difficultyScore) || 0) >= 25
  ).length;
  const tenseNote = deck.cardType === "cloze"
    ? ` · ${selectedKeys.map(key => TENSE_SELECTION_LABELS[key] || key).join(", ")}`
    : "";
  const body = `
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Profile overview</div>
      <div class="flashcardIntroText">Difficulty combines lapses, recent Again or Hard ratings, and reduced spacing. New verbs are listed separately from learned difficulty.</div>
      <div class="flashcardStatsGrid">
        <div><span>Verbs</span><strong>${rows.length}</strong></div>
        <div><span>Cards learned</span><strong>${stats.learnedCount}</strong></div>
        <div><span>Cards due</span><strong>${stats.dueCount}</strong></div>
        <div><span>Difficult verbs</span><strong>${difficultVerbCount}</strong></div>
      </div>
    </div>
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Learner data</div>
      ${renderPracticePlayerControls(playerName)}
      ${renderFlashcardAccountControls(playerName, passcode)}
      <div class="practiceActions">
        <button type="button" class="practiceSecondaryBtn" data-flashcard-progress-load-player>Load learner data</button>
      </div>
    </div>
    <div class="flashcardProgressToolbar">
      <label>
        <span>Card set</span>
        <select data-flashcard-progress-deck>
          ${renderFlashcardDeckSelectOptions(deckId)}
        </select>
      </label>
      <span>${escapeHtml(deck.label)}${escapeHtml(tenseNote)}</span>
    </div>
    ${renderFlashcardProgressTable(rows, progressSort)}
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-flashcard-progress-back>Back to flashcard setup</button>
      <button type="button" class="practiceActionBtn" data-flashcard-progress-study>Study this card set</button>
    </div>
  `;
  showPracticeModal(
    "Flashcard progress",
    `${playerMeta} · ${deck.label}`,
    body
  );
}

function startFlashcardSession(deckId, selectedKeys, sessionSize, playerName, passcode = "") {
  const deck = getFlashcardDeck(deckId);
  const keys = sanitizeFlashcardTenseKeys(selectedKeys);
  const learner = sanitizePracticePlayerName(playerName || getFlashcardState().playerName);
  const cleanPasscode = sanitizeFlashcardPasscode(passcode || getFlashcardState().passcode || getFlashcardAccountFor(learner)?.passcode || "");
  if (!learner) {
    alert("Choose a learner or enter a name before starting.");
    return;
  }
  if (!hasLearnerCredentials(learner, cleanPasscode)) {
    alert("Enter a passcode of at least 4 characters before starting.");
    return;
  }
  PRACTICE_STATE.playerName = savePracticePlayerName(learner);
  const refs = buildFlashcardDeckRefs(deck.id, keys);
  if (!refs.length) {
    alert("No cards are available for that setup. Select at least one tense.");
    return;
  }
  const size = sanitizeFlashcardSessionSizeForMax(sessionSize, refs.length);
  const selectedRefs = selectFlashcardSessionRefs(
    refs,
    size,
    `${deck.id}:${keys.join(",")}`,
    learner
  );
  const queue = selectedRefs.map(buildFlashcard).filter(Boolean);
  if (!queue.length) {
    alert("No cards could be built for that setup.");
    return;
  }
  PRACTICE_STATE.flashcards = defaultFlashcardState({
    mode: "run",
    deckId: deck.id,
    selectedKeys: keys,
    sessionSize: size,
    playerName: learner,
    passcode: cleanPasscode,
    queue,
    initialCardCount: queue.length,
    startedAtMs: Date.now()
  });
  saveFlashcardSettings(getFlashcardState());
  renderFlashcardRun();
}

async function startFlashcardSessionFromSetup() {
  const setup = getFlashcardSetupFromModal();
  if (!setup.playerName) {
    alert("Choose a learner or enter a name before starting.");
    return;
  }
  if (!hasLearnerCredentials(setup.playerName, setup.passcode)) {
    alert("Enter a passcode of at least 4 characters before starting.");
    return;
  }
  if (getFlashcardDeck(setup.deckId).cardType === "cloze") {
    const checked = document.querySelectorAll("#practiceModal input[data-flashcard-tense]:checked");
    if (!checked.length) {
      alert("Select at least one tense for sentence cloze cards.");
      return;
    }
  }
  const synced = await syncFlashcardProgressOnline(setup);
  if (!synced) return;
  startFlashcardSession(setup.deckId, setup.selectedKeys, setup.sessionSize, setup.playerName, setup.passcode);
}

function currentFlashcard(game = getFlashcardState()) {
  return game.queue?.[game.currentIndex] || null;
}

function calculateFlashcardSchedule(progress, rating, now = Date.now()) {
  return window.IVC_FLASHCARDS.calculateSchedule(progress, rating, now);
}

function formatFlashcardInterval(schedule, rating) {
  if (rating === "again") return "<10m";
  const days = Math.max(1, Number(schedule.intervalDays) || 1);
  if (days < 30) return `${days}d`;
  const months = Math.max(1, Math.round(days / 30));
  return `${months}mo`;
}

function renderFlashcardRatingButtons(card) {
  const progress = getFlashcardProgressRecord(card.cardId, getFlashcardState().playerName);
  const ratings = [
    ["again", "Again", "1 / A"],
    ["hard", "Hard", "2 / S"],
    ["good", "Good", "3 / D"],
    ["easy", "Easy", "4 / F"]
  ];
  return ratings.map(([value, label, shortcut]) => {
    const schedule = calculateFlashcardSchedule(progress, value);
    return `
      <button type="button" class="flashcardRatingBtn flashcardRatingBtn--${value}" data-flashcard-rate="${value}">
        <span>${label}</span>
        <small>${formatFlashcardInterval(schedule, value)} · ${shortcut}</small>
      </button>
    `;
  }).join("");
}

function renderFlashcardRun() {
  const game = getFlashcardState();
  const card = currentFlashcard(game);
  if (!card) {
    finishFlashcardSession();
    return;
  }
  const deck = getFlashcardDeck(game.deckId);
  const progress = getFlashcardProgressRecord(card.cardId, game.playerName);
  const cardStatus = progress?.reps
    ? `${progress.lapses ? `${progress.lapses} lapse${progress.lapses === 1 ? "" : "s"}` : "Review card"}`
    : "New card";
  const progressText = `${Math.min(game.currentIndex + 1, game.queue.length)} / ${game.queue.length}`;
  const ratingTotal = Object.values(game.ratingCounts || {}).reduce((sum, count) => sum + (Number(count) || 0), 0);
  const front = card.cardType === "verb-forward" ? `
    <div class="flashcardPromptLabel">Spanish infinitive</div>
    <div class="flashcardInfinitive">${escapeHtml(card.infinitive)}</div>
    <div class="flashcardInstruction">Recall the English meaning, then show the answer.</div>
    ${game.revealed ? `
      <div class="flashcardAnswer">
        <span>English meaning</span>
        <strong>${escapeHtml(card.meaning)}</strong>
      </div>
    ` : ""}
  ` : card.cardType === "verb-reverse" ? `
    <div class="flashcardPromptLabel">English meaning</div>
    <div class="flashcardInfinitive flashcardMeaningPrompt">${escapeHtml(card.meaning)}</div>
    <div class="flashcardInstruction">Recall the Spanish infinitive, then show the answer.</div>
    ${game.revealed ? `
      <div class="flashcardAnswer">
        <span>Spanish infinitive</span>
        <strong>${escapeHtml(card.infinitive)}</strong>
      </div>
    ` : ""}
  ` : `
    <div class="flashcardPromptLabel">Complete the Spanish sentence</div>
    <div class="flashcardSentence flashcardSentence--cloze">${escapeHtml(card.clozeSpanish)}</div>
    <div class="flashcardTranslation">
      <span>English translation</span>
      <strong>${escapeHtml(card.english)}</strong>
    </div>
    ${game.revealed ? `
      <div class="flashcardAnswer">
        <span>Answer</span>
        <strong>${escapeHtml(card.answer)}</strong>
        <div class="flashcardFullSentence">${escapeHtml(card.spanish)}</div>
      </div>
    ` : ""}
  `;
  const action = game.revealed ? `
    <div class="flashcardRatingHelp">How well did you know it? Keyboard: 1/A Again, 2/S Hard, 3/D Good, 4/F Easy.</div>
    <div class="flashcardRatingGrid">${renderFlashcardRatingButtons(card)}</div>
  ` : `
    <div class="practiceActions practiceActions--primary">
      <button type="button" class="practiceActionBtn flashcardRevealBtn" data-flashcard-reveal>Show answer <span>Space</span></button>
    </div>
  `;
  const metadata = card.cardType === "cloze"
    ? `${card.tenseLabel} · ${card.personLabel} · ${card.source}`
    : `#${card.displayNumber} · ${cardStatus}`;
  const body = `
    <div class="flashcardTop">
      <div>
        <div class="practiceSectionTitle">Progress</div>
        <div class="infinitiveGameProgress">${escapeHtml(progressText)}</div>
      </div>
      <div class="infinitiveGamePills">
        <div class="practiceScorePill">${escapeHtml(cardStatus)}</div>
        <div class="practiceScorePill">Reviewed ${ratingTotal}</div>
        <div class="practiceScorePill practiceScorePill--warn">Again ${game.ratingCounts.again || 0}</div>
      </div>
    </div>
    <article class="practicePanel flashcardCard" aria-live="polite">
      <div class="flashcardCardMeta">${escapeHtml(metadata)}</div>
      ${front}
    </article>
    ${action}
    <div class="flashcardSessionHint">Again cards return after a few other cards. Closing the window is safe; every rating is saved immediately.</div>
  `;
  showPracticeModal(
    "Adaptive flashcards",
    `${game.playerName} · ${deck.label}`,
    body
  );
  setTimeout(() => {
    const modal = document.getElementById("practiceModal");
    if (!modal) return;
    modal.tabIndex = -1;
    modal.focus();
  }, 0);
}

function revealCurrentFlashcard() {
  const game = getFlashcardState();
  if (game.mode !== "run") return;
  game.revealed = true;
  renderFlashcardRun();
}

function rateCurrentFlashcard(rating) {
  const allowed = new Set(["again", "hard", "good", "easy"]);
  const value = allowed.has(rating) ? rating : "good";
  const game = getFlashcardState();
  const card = currentFlashcard(game);
  if (!card || !game.revealed) return;
  const previous = getFlashcardProgressRecord(card.cardId, game.playerName);
  const cards = getFlashcardProgressCards(game.playerName);
  const schedule = calculateFlashcardSchedule(previous, value);
  cards[card.cardId] = schedule;
  saveFlashcardProgressStore();
  saveFlashcardProgressOnline(card.cardId, schedule, game);
  game.ratingCounts[value] = Math.max(0, Number(game.ratingCounts[value]) || 0) + 1;
  if (value === "again") {
    const insertAt = Math.min(game.queue.length, game.currentIndex + FLASHCARD_AGAIN_GAP + 1);
    game.queue.splice(insertAt, 0, { ...card });
  }
  game.currentIndex += 1;
  game.revealed = false;
  if (game.currentIndex >= game.queue.length) {
    finishFlashcardSession();
    return;
  }
  renderFlashcardRun();
}

function finishFlashcardSession() {
  const game = getFlashcardState();
  if (game.mode === "result") {
    renderFlashcardResult();
    return;
  }
  game.mode = "result";
  game.finishedAtMs = Date.now();
  game.durationMs = Math.max(0, game.finishedAtMs - (Number(game.startedAtMs) || game.finishedAtMs));
  renderFlashcardResult();
}

function renderFlashcardResult() {
  const game = getFlashcardState();
  const deck = getFlashcardDeck(game.deckId);
  const refs = buildFlashcardDeckRefs(game.deckId, game.selectedKeys);
  const stats = getFlashcardDeckStats(refs, Date.now(), game.playerName);
  const ratings = game.ratingCounts || {};
  const reviewed = Object.values(ratings).reduce((sum, count) => sum + (Number(count) || 0), 0);
  const body = `
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Session complete</div>
      <div class="infinitiveGameResultGrid flashcardResultGrid">
        <div><span>Reviews</span><strong>${reviewed}</strong></div>
        <div><span>Again</span><strong>${ratings.again || 0}</strong></div>
        <div><span>Hard</span><strong>${ratings.hard || 0}</strong></div>
        <div><span>Good + Easy</span><strong>${(ratings.good || 0) + (ratings.easy || 0)}</strong></div>
        <div><span>Time</span><strong>${formatPracticeDuration(game.durationMs || 0)}</strong></div>
      </div>
    </div>
    <div class="practicePanel flashcardFlatPanel">
      <div class="practiceSectionTitle">Deck now</div>
      <div class="flashcardStatsGrid">
        <div><span>Due</span><strong>${stats.dueCount}</strong></div>
        <div><span>New</span><strong>${stats.newCount}</strong></div>
        <div><span>Learned</span><strong>${stats.learnedCount}</strong></div>
        <div><span>Difficult</span><strong>${stats.difficultCount}</strong></div>
      </div>
    </div>
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-flashcard-setup>Change card set</button>
      <button type="button" class="practiceSecondaryBtn" data-flashcard-progress>View progress</button>
      <button type="button" class="practiceActionBtn" data-flashcard-retry>Study next cards</button>
    </div>
  `;
  showPracticeModal(
    "Flashcard session complete",
    `${game.playerName} · ${deck.label}`,
    body
  );
}

async function resetCurrentFlashcardDeckProgress() {
  const setup = getFlashcardSetupFromModal();
  if (!setup.playerName) {
    alert("Choose a learner or enter a name before resetting progress.");
    return;
  }
  if (!hasLearnerCredentials(setup.playerName, setup.passcode)) {
    alert("Enter a passcode of at least 4 characters before resetting progress.");
    return;
  }
  const deck = getFlashcardDeck(setup.deckId);
  const resetKeys = deck.cardType === "cloze" ? FLASHCARD_CLOZE_TENSE_KEYS : setup.selectedKeys;
  const refs = buildFlashcardDeckRefs(setup.deckId, resetKeys);
  const synced = await syncFlashcardProgressOnline(setup);
  if (!synced) return;
  if (!window.confirm(`Reset ${setup.playerName}'s saved progress for ${deck.label}? Cards shared with the other list will also be reset.`)) return;
  const cards = getFlashcardProgressCards(setup.playerName);
  const cardIds = refs.map(ref => ref.cardId).filter(Boolean);
  refs.forEach(ref => {
    delete cards[ref.cardId];
  });
  saveFlashcardProgressStore();
  await resetFlashcardProgressOnline(setup, cardIds);
  renderFlashcardSetup(setup);
}

function buildPracticeScorePayload(verbs, inputs, scored, attemptId) {
  const startedAtMs = Number(PRACTICE_STATE.startedAtMs) || Date.now();
  const submittedAtMs = Number(PRACTICE_STATE.submittedAtMs) || Date.now();
  return {
    attemptId,
    playerName: PRACTICE_STATE.playerName,
    ...learnerCredentials(PRACTICE_STATE.playerName),
    attemptToken: PRACTICE_STATE.onlineAttemptToken,
    verbKeys: verbs.map(verb => verb._key),
    selectedKeys: [...PRACTICE_STATE.selectedKeys],
    inputs,
    clientSummary: scored.summary,
    startedAt: new Date(startedAtMs).toISOString(),
    submittedAt: new Date(submittedAtMs).toISOString(),
    durationMs: PRACTICE_STATE.durationMs || Math.max(0, submittedAtMs - startedAtMs)
  };
}

async function submitPracticeScoreOnline(payload) {
  try {
    const data = await window.IVC_API.post("/api/practice-scores", payload);
    if (PRACTICE_STATE.onlineAttemptId !== payload.attemptId) return;
    captureLearnerSession(PRACTICE_STATE.playerName, data.account);
    if (data.configured === false) {
      PRACTICE_STATE.onlineScoreStatus = "unavailable";
      PRACTICE_STATE.onlineScoreMessage = data.message || "Online scores need storage setup.";
      PRACTICE_STATE.onlineLeaderboard = null;
    } else {
      PRACTICE_STATE.onlineScoreStatus = "saved";
      PRACTICE_STATE.onlineScoreMessage = "";
      PRACTICE_STATE.onlineLeaderboard = data.leaderboard || null;
    }
  } catch {
    if (PRACTICE_STATE.onlineAttemptId !== payload.attemptId) return;
    PRACTICE_STATE.onlineScoreStatus = "error";
    PRACTICE_STATE.onlineScoreMessage = "Online score could not be reached.";
    PRACTICE_STATE.onlineLeaderboard = null;
  }
  renderPracticeRun();
}

function renderPracticeNextControls() {
  return `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Next practice</div>
      <div class="practiceNextControls">
        <div class="practiceField">
          <label for="practiceNextPattern">Pattern</label>
          <select id="practiceNextPattern" class="practiceSelect" data-practice-next-pattern>
            ${renderPracticePatternOptions(PRACTICE_STATE.nextPatternFilter || "all")}
          </select>
        </div>
        <div class="practiceField">
          <label for="practiceNextTag">Set</label>
          <select id="practiceNextTag" class="practiceSelect" data-practice-next-tag>
            ${renderPracticeTagOptions(PRACTICE_STATE.nextTagFilter || "all")}
          </select>
        </div>
        <button type="button" class="practiceActionBtn" data-practice-random-next>Random next set</button>
      </div>
    </div>
  `;
}

function renderPracticeRun() {
  const verbs = getPracticeVerbs();
  if (!verbs.length) return;
  PRACTICE_STATE.verbKey = verbs[0]._key;
  PRACTICE_STATE.verbKeys = verbs.map(verb => verb._key);
  const submittedControls = PRACTICE_STATE.submitted
    ? `
      <div class="practiceActions">
        <button type="button" class="practiceSecondaryBtn" data-practice-summary>Finish session</button>
        <button type="button" class="practiceActionBtn" data-practice-retry>Try again</button>
        <button type="button" class="practiceSecondaryBtn" data-practice-setup>Adjust setup</button>
      </div>
    `
    : `
      <div class="practiceActions">
        <button type="button" class="practiceActionBtn" data-practice-submit>Submit</button>
      </div>
    `;
  const title = verbs.length === 1 ? "Conjugation practice" : `${verbs.length}-verb conjugation practice`;
  const modalTitle = PRACTICE_STATE.submitted ? `${title} result` : title;
  const meta = verbs.map(verb => `${verb.infinitive} #${getDisplayVerbNumber(verb)}`).join(" / ");
  const scoreHtml = renderPracticeScorePills(PRACTICE_STATE.summary);
  const body = `
    ${scoreHtml ? `<div class="practiceRunTop">${scoreHtml}</div>` : ""}
    ${PRACTICE_STATE.submitted ? renderPracticeLeaderboard() : ""}
    ${PRACTICE_STATE.submitted ? "" : `<div class="practiceTypingHint">Accents: Ctrl/Cmd+Shift+A/E/I/O/U/N. If Chrome catches N, Ctrl/Cmd+Shift+; also gives ñ. Mac also supports Option+E then vowel, Option+N then n. Double-space moves next.</div>`}
    ${renderPracticeMatrix(verbs, PRACTICE_STATE.selectedKeys)}
    ${submittedControls}
  `;
  showPracticeModal(modalTitle, meta, body, { locked: !PRACTICE_STATE.submitted });
  const firstInput = document.querySelector("#practiceModal .practiceInput:not([disabled])");
  if (firstInput) {
    setTimeout(() => {
      focusInputAtEnd(firstInput);
    }, 0);
  }
}

async function startPracticeAttempt(verbKey, selectedKeys, verbKeys = null) {
  const keys = practiceSelectionKeys(selectedKeys);
  const resolvedVerbKeys = Array.isArray(verbKeys) && verbKeys.length ? verbKeys : [verbKey];
  const verbs = resolvedVerbKeys.map(findVerbByKey).filter(Boolean);
  if (!verbs.length || verbs.some(verb => !hasPracticeAnswerKey(verb))) return;
  if (!verbs.some(verb => getPracticeCellKeys(verb, keys).length)) {
    alert("Select at least one form to practice.");
    return;
  }
  let onlineAttempt;
  try {
    const data = await window.IVC_API.post("/api/practice-scores", {
      action: "start",
      ...learnerCredentials(PRACTICE_STATE.playerName),
      verbKeys: verbs.map(verb => verb._key),
      selectedKeys: keys
    });
    captureLearnerSession(PRACTICE_STATE.playerName, data.account);
    onlineAttempt = data.attempt;
  } catch (err) {
    alert(err?.message || "The online practice attempt could not be started.");
    return;
  }
  if (!onlineAttempt?.token || !onlineAttempt?.attemptId) {
    alert("The online practice attempt could not be started.");
    return;
  }
  PRACTICE_STATE.selectedKeys = keys;
  PRACTICE_STATE.verbKey = verbs[0]._key;
  PRACTICE_STATE.verbKeys = verbs.map(verb => verb._key);
  PRACTICE_STATE.inputs = {};
  PRACTICE_STATE.statusByCell = {};
  PRACTICE_STATE.summary = null;
  PRACTICE_STATE.submitted = false;
  PRACTICE_STATE.setupSkipsIntro = false;
  PRACTICE_STATE.startedAtMs = Date.parse(onlineAttempt.startedAt || "") || Date.now();
  PRACTICE_STATE.submittedAtMs = 0;
  PRACTICE_STATE.durationMs = 0;
  PRACTICE_STATE.onlineScoreStatus = "idle";
  PRACTICE_STATE.onlineScoreMessage = "";
  PRACTICE_STATE.onlineLeaderboard = null;
  PRACTICE_STATE.onlineAttemptId = onlineAttempt.attemptId;
  PRACTICE_STATE.onlineAttemptToken = onlineAttempt.token;
  renderPracticeRun();
}

function collectPracticeInputs() {
  const inputs = {};
  document.querySelectorAll("#practiceModal .practiceInput[data-practice-input-key]").forEach(input => {
    inputs[input.dataset.practiceInputKey] = syncPracticeInputValue(input);
  });
  return inputs;
}

function submitPracticeAttempt() {
  const verbs = getPracticeVerbs();
  if (!verbs.length) return;
  const inputs = collectPracticeInputs();
  const scored = summarizePracticeInputs(verbs, PRACTICE_STATE.selectedKeys, inputs);
  const attemptId = PRACTICE_STATE.onlineAttemptId;
  if (!attemptId || !PRACTICE_STATE.onlineAttemptToken) {
    alert("This attempt is no longer valid. Start a new practice attempt.");
    return;
  }
  const submittedAtMs = Date.now();
  const startedAtMs = Number(PRACTICE_STATE.startedAtMs) || submittedAtMs;
  PRACTICE_STATE.inputs = inputs;
  PRACTICE_STATE.statusByCell = scored.statusByCell;
  PRACTICE_STATE.summary = scored.summary;
  PRACTICE_STATE.submitted = true;
  PRACTICE_STATE.submittedAtMs = submittedAtMs;
  PRACTICE_STATE.durationMs = Math.max(0, submittedAtMs - startedAtMs);
  PRACTICE_STATE.onlineScoreStatus = "saving";
  PRACTICE_STATE.onlineScoreMessage = "";
  PRACTICE_STATE.onlineLeaderboard = null;
  PRACTICE_STATE.attempts.push({
    id: attemptId,
    verbKeys: verbs.map(verb => verb._key),
    infinitive: verbs.map(verb => verb.infinitive).join(" / "),
    displayNumber: verbs.map(getDisplayVerbNumber).join(" / "),
    pattern: verbs.map(inferPatternCategory).join(" / "),
    selectedKeys: [...PRACTICE_STATE.selectedKeys],
    summary: deepClone(scored.summary),
    perVerb: deepClone(scored.perVerb),
    playerName: PRACTICE_STATE.playerName,
    durationMs: PRACTICE_STATE.durationMs,
    checkedAt: new Date().toISOString()
  });
  renderPracticeRun();
  submitPracticeScoreOnline(buildPracticeScorePayload(verbs, inputs, scored, attemptId));
}

function chooseRandomPracticeVerb() {
  const excludeKeys = PRACTICE_STATE.verbKeys?.length ? PRACTICE_STATE.verbKeys : [PRACTICE_STATE.verbKey];
  const candidates = getPracticeCandidateVerbs({ excludeKeys });
  if (!candidates.length) {
    alert("No verbs match those filters.");
    return null;
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function startRandomPracticeVerb() {
  const next = chooseRandomPracticeVerb();
  if (!next) return;
  const verbKeys = resolvePracticeVerbKeysFromSlotConfigs(next._key, PRACTICE_STATE.extraVerbSlots || []);
  if (!verbKeys) return;
  selectVerbByKey(next._key);
  startPracticeAttempt(next._key, PRACTICE_STATE.selectedKeys, verbKeys);
}

function summarizePracticeSession() {
  const totals = { correct: 0, accent_warning: 0, incorrect: 0, empty: 0, total: 0, points: 0, percent: 0 };
  PRACTICE_STATE.attempts.forEach(attempt => {
    const summary = attempt.summary || {};
    totals.correct += summary.correct || 0;
    totals.accent_warning += summary.accent_warning || 0;
    totals.incorrect += summary.incorrect || 0;
    totals.empty += summary.empty || 0;
    totals.total += summary.total || 0;
    totals.points += summary.points || 0;
  });
  totals.percent = totals.total ? Math.round((totals.points / totals.total) * 100) : 0;
  return totals;
}

function formatPracticePatternCategory(category) {
  const labels = {
    "regular-ar": "Regular -ar",
    "regular-er": "Regular -er",
    "regular-ir": "Regular -ir",
    irregular: "Irregular",
    other: "Other"
  };
  return labels[category] || category || "";
}

function renderPracticeSummary() {
  const totals = summarizePracticeSession();
  const rows = PRACTICE_STATE.attempts.map((attempt, idx) => {
    const s = attempt.summary || {};
    const perVerb = Array.isArray(attempt.perVerb) && attempt.perVerb.length
      ? attempt.perVerb
      : [{
          infinitive: attempt.infinitive,
          displayNumber: attempt.displayNumber,
          pattern: attempt.pattern
        }];
    const verbsHtml = perVerb.map(item => (
      `<div>${escapeHtml(item.infinitive || "")} <span class="pill">#${escapeHtml(item.displayNumber || "")}</span></div>`
    )).join("");
    const patternsHtml = perVerb.map(item => (
      `<div>${escapeHtml(formatPracticePatternCategory(item.pattern || ""))}</div>`
    )).join("");
    return `
      <tr>
        <td>${idx + 1}</td>
        <td>${verbsHtml}</td>
        <td>${patternsHtml}</td>
        <td class="practiceSummaryScore">${s.points || 0}/${s.total || 0} (${s.percent || 0}%)</td>
        <td>${s.correct || 0}</td>
        <td>${s.accent_warning || 0}</td>
        <td>${s.incorrect || 0}</td>
        <td>${s.empty || 0}</td>
      </tr>
    `;
  }).join("");
  const body = `
    <div class="practicePanel">
      <div class="practiceSectionTitle">Session score</div>
      ${renderPracticeScorePills(totals)}
    </div>
    <div class="practicePanel">
      <div class="practiceSectionTitle">Practice sets</div>
      ${rows ? `
        <table class="practiceSummaryTable">
          <thead>
            <tr>
              <th>#</th>
              <th>Verb</th>
              <th>Pattern</th>
              <th>Score</th>
              <th>Exact</th>
              <th>Accents</th>
              <th>Wrong</th>
              <th>Empty</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      ` : `<div class="practiceEmptyState">No attempts yet.</div>`}
    </div>
    <div class="practiceActions">
      <button type="button" class="practiceSecondaryBtn" data-practice-reset-session>New session</button>
      <button type="button" class="practiceActionBtn" data-practice-close>Done</button>
    </div>
  `;
  showPracticeModal("Conjugation practice summary", `${PRACTICE_STATE.attempts.length} attempted`, body);
}

function resetPracticeSession() {
  PRACTICE_STATE.attempts = [];
  PRACTICE_STATE.inputs = {};
  PRACTICE_STATE.statusByCell = {};
  PRACTICE_STATE.summary = null;
  PRACTICE_STATE.submitted = false;
  PRACTICE_STATE.verbKeys = PRACTICE_STATE.verbKey ? [PRACTICE_STATE.verbKey] : [];
  PRACTICE_STATE.startedAtMs = 0;
  PRACTICE_STATE.submittedAtMs = 0;
  PRACTICE_STATE.durationMs = 0;
  PRACTICE_STATE.onlineScoreStatus = "idle";
  PRACTICE_STATE.onlineScoreMessage = "";
  PRACTICE_STATE.onlineLeaderboard = null;
  PRACTICE_STATE.onlineAttemptId = "";
  resetPracticeChallengeWeekDefault();
  renderPracticeSetup(PRACTICE_STATE.verbKey || CURRENT_VERB_KEY, { useCurrentChallengeDefault: true });
}

function updatePracticeNextFilters() {
  const pattern = document.querySelector("#practiceModal [data-practice-next-pattern]");
  const tag = document.querySelector("#practiceModal [data-practice-next-tag]");
  if (pattern) PRACTICE_STATE.nextPatternFilter = pattern.value || "all";
  if (tag) PRACTICE_STATE.nextTagFilter = tag.value || "all";
}

function bindPracticeModalInteractions() {
  const { overlay, modal } = practiceOverlayEls();
  if (!overlay || !modal) return;

  if (modal._ivcFocusTrapHandler) modal.removeEventListener("keydown", modal._ivcFocusTrapHandler);
  modal._ivcFocusTrapHandler = (event) => {
    if (event.key === "Escape" && !PRACTICE_STATE.modalLocked) {
      event.preventDefault();
      hidePracticeModal();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(modal.querySelectorAll(
      "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex='-1'])"
    )).filter(element => element.offsetParent !== null);
    if (!focusable.length) {
      event.preventDefault();
      modal.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  modal.addEventListener("keydown", modal._ivcFocusTrapHandler);

  overlay.onclick = (e) => {
    if (e.target === overlay && !PRACTICE_STATE.modalLocked) hidePracticeModal();
  };
  modal.querySelectorAll("[data-practice-close]").forEach(btn => {
    btn.addEventListener("click", hidePracticeModal);
  });
  modal.querySelector("[data-practice-challenge-week]")?.addEventListener("change", (e) => {
    const week = Number(e.currentTarget.value) || 0;
    PRACTICE_STATE.challengeWeekOverride = week ? String(week) : "";
    PRACTICE_STATE.setupSkipsIntro = false;
    renderPracticeSetup(PRACTICE_STATE.verbKey || CURRENT_VERB_KEY, { useCurrentChallengeDefault: true });
  });
  modal.querySelector("[data-practice-start]")?.addEventListener("click", async () => {
    const selected = getPracticeSelectedKeysFromModal();
    if (!selected.length) {
      alert("Select at least one form to practice.");
      return;
    }
    const playerName = getPracticePlayerNameFromModal();
    if (!playerName) {
      alert("Enter a player name for online scoring.");
      return;
    }
    const passcode = getFlashcardPasscodeFromModal() ||
      sanitizeFlashcardPasscode(getFlashcardAccountFor(playerName)?.passcode || loadFlashcardPasscode(playerName));
    const signedIn = await authenticateLearnerAccountOnline({ playerName, passcode });
    if (!signedIn) return;
    PRACTICE_STATE.playerName = savePracticePlayerName(playerName);
    const slots = getPracticeExtraSlotsFromModal();
    PRACTICE_STATE.extraVerbSlots = slots;
    PRACTICE_STATE.tabOrder = getPracticeTabOrderFromModal();
    const baseVerbKey = PRACTICE_STATE.verbKey || CURRENT_VERB_KEY;
    const verbKeys = resolvePracticeVerbKeysFromSlotConfigs(baseVerbKey, slots);
    if (!verbKeys) return;
    if (PRACTICE_STATE.setupSkipsIntro && isCurrentChallengeDefaultSelection(verbKeys, selected)) {
      startPracticeAttempt(baseVerbKey, selected, verbKeys);
      return;
    }
    renderPracticeIntro(baseVerbKey, selected, verbKeys);
  });
  modal.querySelector("[data-practice-intro-setup]")?.addEventListener("click", () => {
    renderPracticeSetup(PRACTICE_STATE.verbKey || CURRENT_VERB_KEY, {
      useCurrentChallengeDefault: true,
      skipIntroOnStart: true
    });
  });
  modal.querySelector("[data-practice-begin]")?.addEventListener("click", () => {
    startPracticeAttempt(
      PRACTICE_STATE.verbKey || CURRENT_VERB_KEY,
      PRACTICE_STATE.selectedKeys,
      PRACTICE_STATE.verbKeys
    );
  });
  modal.querySelectorAll("[data-leaderboard-view]").forEach(btn => {
    btn.addEventListener("click", () => {
      const selected = getPracticeSelectedKeysFromModal();
      if (!selected.length) {
        alert("Select at least one form for the leaderboard.");
        return;
      }
      const slots = getPracticeExtraSlotsFromModal();
      PRACTICE_STATE.extraVerbSlots = slots;
      const baseVerbKey = PRACTICE_STATE.verbKey || CURRENT_VERB_KEY;
      const verbKeys = resolvePracticeVerbKeysFromSlotConfigs(baseVerbKey, slots);
      if (!verbKeys) return;
      viewPracticeLeaderboard(baseVerbKey, selected, verbKeys);
    });
  });
  const customPlayerInput = modal.querySelector("[data-practice-player-custom]");
  const customPlayerRadio = modal.querySelector('input[data-practice-player-preset="custom"]');
  if (customPlayerInput && customPlayerRadio) {
    const selectCustomPlayer = () => {
      customPlayerRadio.checked = true;
    };
    customPlayerInput.addEventListener("focus", selectCustomPlayer);
    customPlayerInput.addEventListener("input", selectCustomPlayer);
  }
  const refreshFlashcardProfile = async () => {
    if (!modal.querySelector("[data-flashcard-start]")) return;
    const setup = getFlashcardSetupFromModal();
    if (!setup.playerName) return;
    if (!hasLearnerCredentials(setup.playerName, setup.passcode)) {
      alert("Enter a passcode of at least 4 characters to load learner progress.");
      modal.querySelector("[data-flashcard-passcode]")?.focus();
      return;
    }
    const synced = await syncFlashcardProgressOnline(setup);
    if (!synced) return;
    renderFlashcardSetup(setup);
  };
  modal.querySelectorAll("input[data-practice-player-preset]").forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      if (input.dataset.practicePlayerPreset === "custom" && !getPracticePlayerNameFromModal()) {
        customPlayerInput?.focus();
        return;
      }
      if (modal.querySelector("[data-flashcard-start]")) {
        renderFlashcardSetup(getFlashcardSetupFromModal());
        return;
      }
      const playerName = getPracticePlayerNameFromModal();
      const passcode = loadFlashcardPasscode(playerName);
      const passcodeInput = modal.querySelector("[data-flashcard-passcode]");
      if (passcodeInput) passcodeInput.value = passcode;
      setFlashcardAccountStatus("idle", "New passcodes need 8+ characters; existing learner passcodes still work.", {
        playerName,
        passcode,
        authenticated: false
      });
      updateFlashcardAccountDomStatus("idle", PRACTICE_STATE.flashcardAccount.message);
    });
  });
  modal.querySelector("[data-learner-logout]")?.addEventListener("click", () => {
    const playerName = getPracticePlayerNameFromModal() || PRACTICE_STATE.playerName || "";
    clearFlashcardPasscode(playerName);
    setFlashcardAccountStatus("idle", "Choose a learner and enter their passcode.", {
      playerName: "",
      passcode: "",
      authenticated: false,
      storage: "",
      created: false
    });
    PRACTICE_STATE.playerName = "";
    if (modal.querySelector("[data-flashcard-start]")) {
      renderFlashcardSetup({ ...getFlashcardSetupFromModal(), playerName: "", passcode: "" });
      return;
    }
    if (modal.querySelector("[data-infinitive-game-start]")) {
      const game = getInfinitiveGameState();
      renderInfinitiveGameSetup({
        listId: game.listId,
        setNumber: game.setNumber,
        playerName: "",
        passcode: ""
      });
      return;
    }
    if (modal.querySelector("[data-practice-start]")) {
      renderPracticeSetup(PRACTICE_STATE.verbKey || CURRENT_VERB_KEY, {
        skipIntroOnStart: PRACTICE_STATE.setupSkipsIntro
      });
    }
  });
  modal.querySelector("[data-learner-recovery-toggle]")?.addEventListener("click", (event) => {
    const panel = modal.querySelector("[data-learner-recovery-panel]");
    if (!panel) return;
    panel.hidden = !panel.hidden;
    event.currentTarget.textContent = panel.hidden ? "Forgot passcode?" : "Cancel recovery";
    event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) modal.querySelector("[data-learner-recovery-key]")?.focus();
  });
  modal.querySelector("[data-learner-recovery-submit]")?.addEventListener("click", () => {
    recoverLearnerPasscodeOnline();
  });
  modal.querySelector("[data-flashcard-profile-refresh]")?.addEventListener("click", refreshFlashcardProfile);
  modal.querySelectorAll("input[data-flashcard-deck]").forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      const setup = getFlashcardSetupFromModal();
      renderFlashcardSetup(setup);
    });
  });
  modal.querySelectorAll("input[data-flashcard-tense]").forEach(input => {
    input.addEventListener("change", () => {
      if (!document.querySelector("#practiceModal input[data-flashcard-tense]:checked")) {
        input.checked = true;
        return;
      }
      renderFlashcardSetup(getFlashcardSetupFromModal());
    });
  });
  const flashcardSessionRange = modal.querySelector("[data-flashcard-session-size]");
  const flashcardSessionNumber = modal.querySelector("[data-flashcard-session-size-number]");
  const flashcardSessionLabel = modal.querySelector("[data-flashcard-session-size-label]");
  const syncFlashcardSessionSizeControl = (rawValue) => {
    const max = Number(flashcardSessionRange?.max || flashcardSessionNumber?.max) || FLASHCARD_SESSION_SIZE_MAX;
    const size = sanitizeFlashcardSessionSizeForMax(rawValue, max);
    if (flashcardSessionRange) flashcardSessionRange.value = String(size);
    if (flashcardSessionNumber) flashcardSessionNumber.value = String(size);
    if (flashcardSessionLabel) flashcardSessionLabel.textContent = `${size} cards`;
    const startBtn = modal.querySelector("[data-flashcard-start]");
    if (startBtn) startBtn.textContent = `Study ${size} cards`;
  };
  flashcardSessionRange?.addEventListener("input", (e) => syncFlashcardSessionSizeControl(e.currentTarget.value));
  flashcardSessionRange?.addEventListener("change", () => renderFlashcardSetup(getFlashcardSetupFromModal()));
  flashcardSessionNumber?.addEventListener("input", (e) => syncFlashcardSessionSizeControl(e.currentTarget.value));
  flashcardSessionNumber?.addEventListener("change", () => renderFlashcardSetup(getFlashcardSetupFromModal()));
  modal.querySelector("[data-flashcard-start]")?.addEventListener("click", startFlashcardSessionFromSetup);
  modal.querySelector("[data-flashcard-progress]")?.addEventListener("click", async () => {
    const game = getFlashcardState();
    const setup = modal.querySelector("input[data-flashcard-deck]")
      ? getFlashcardSetupFromModal()
      : {
          deckId: game.deckId,
          selectedKeys: game.selectedKeys,
          sessionSize: game.sessionSize,
          playerName: game.playerName,
          passcode: game.passcode
        };
    if (!setup.playerName) {
      alert("Choose a learner or enter a name to view progress.");
      return;
    }
    if (!hasLearnerCredentials(setup.playerName, setup.passcode)) {
      alert("Enter a passcode of at least 4 characters to view progress.");
      return;
    }
    const synced = await syncFlashcardProgressOnline(setup);
    if (!synced) return;
    renderFlashcardProgressView(setup);
  });
  modal.querySelector("[data-flashcard-progress-back]")?.addEventListener("click", () => {
    const game = getFlashcardState();
    renderFlashcardSetup({
      deckId: game.deckId,
      selectedKeys: game.selectedKeys,
      sessionSize: game.sessionSize,
      playerName: game.playerName,
      passcode: game.passcode
    });
  });
  modal.querySelector("[data-flashcard-progress-study]")?.addEventListener("click", () => {
    const game = getFlashcardState();
    startFlashcardSession(game.deckId, game.selectedKeys, game.sessionSize, game.playerName, game.passcode);
  });
  modal.querySelector("[data-flashcard-progress-deck]")?.addEventListener("change", (e) => {
    const game = getFlashcardState();
    renderFlashcardProgressView({
      deckId: e.currentTarget.value,
      selectedKeys: game.selectedKeys,
      sessionSize: game.sessionSize,
      playerName: game.playerName,
      passcode: game.passcode,
      progressSort: game.progressSort
    });
  });
  modal.querySelector("[data-flashcard-progress-load-player]")?.addEventListener("click", async () => {
    const game = getFlashcardState();
    const playerName = getPracticePlayerNameFromModal();
    const passcode = getFlashcardPasscodeFromModal();
    if (!playerName) {
      alert("Choose a learner or enter a name to view progress.");
      return;
    }
    if (!hasLearnerCredentials(playerName, passcode)) {
      alert("Enter a passcode of at least 4 characters to view progress.");
      return;
    }
    const synced = await syncFlashcardProgressOnline({
      deckId: game.deckId,
      selectedKeys: game.selectedKeys,
      sessionSize: game.sessionSize,
      playerName,
      passcode
    });
    if (!synced) return;
    renderFlashcardProgressView({
      deckId: game.deckId,
      selectedKeys: game.selectedKeys,
      sessionSize: game.sessionSize,
      playerName,
      passcode,
      progressSort: game.progressSort
    });
  });
  modal.querySelectorAll("[data-flashcard-progress-sort]").forEach(btn => {
    btn.addEventListener("click", () => {
      const game = getFlashcardState();
      renderFlashcardProgressView({
        deckId: game.deckId,
        selectedKeys: game.selectedKeys,
        sessionSize: game.sessionSize,
        playerName: game.playerName,
        passcode: game.passcode,
        progressSort: btn.dataset.flashcardProgressSort || game.progressSort
      });
    });
  });
  modal.querySelector("[data-flashcard-reveal]")?.addEventListener("click", revealCurrentFlashcard);
  modal.querySelectorAll("[data-flashcard-rate]").forEach(btn => {
    btn.addEventListener("click", () => rateCurrentFlashcard(btn.dataset.flashcardRate || "good"));
  });
  modal.querySelector("[data-flashcard-setup]")?.addEventListener("click", () => {
    const game = getFlashcardState();
    renderFlashcardSetup({
      deckId: game.deckId,
      selectedKeys: game.selectedKeys,
      sessionSize: game.sessionSize,
      playerName: game.playerName,
      passcode: game.passcode
    });
  });
  modal.querySelector("[data-flashcard-retry]")?.addEventListener("click", () => {
    const game = getFlashcardState();
    startFlashcardSession(game.deckId, game.selectedKeys, game.sessionSize, game.playerName, game.passcode);
  });
  modal.querySelector("[data-flashcard-reset]")?.addEventListener("click", resetCurrentFlashcardDeckProgress);
  modal.querySelector("[data-flashcard-infinitive-game]")?.addEventListener("click", () => {
    renderInfinitiveGameSetup();
  });
  modal.onkeydown = (e) => {
    const game = getFlashcardState();
    if (game.mode !== "run" || !modal.querySelector(".flashcardCard")) return;
    if (e.target?.closest?.("button, input, select, textarea, a, [contenteditable='true']")) return;
    if (!game.revealed && (e.key === " " || e.code === "Space")) {
      e.preventDefault();
      revealCurrentFlashcard();
      return;
    }
    if (!game.revealed) return;
    const key = String(e.key || "").toLowerCase();
    const ratingByKey = {
      "1": "again",
      "2": "hard",
      "3": "good",
      "4": "easy",
      a: "again",
      s: "hard",
      d: "good",
      f: "easy"
    };
    const rating = ratingByKey[key];
    if (!rating) return;
    e.preventDefault();
    rateCurrentFlashcard(rating);
  };
  modal.querySelectorAll("input[data-infinitive-game-list]").forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      const playerName = getPracticePlayerNameFromModal() || getInfinitiveGameState().playerName;
      const listId = getInfinitiveGameListId(input.dataset.infinitiveGameList);
      if (getInfinitiveGameState().mode === "leaderboard") {
        renderInfinitiveGameLeaderboardView({ listId, setNumber: 1 });
      } else {
        renderInfinitiveGameSetup({ listId, setNumber: 1, playerName });
      }
    });
  });
  modal.querySelectorAll("input[data-infinitive-game-set]").forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      const playerName = getPracticePlayerNameFromModal() || getInfinitiveGameState().playerName;
      const { listId } = getInfinitiveGameSetupFromModal();
      const setNumber = getInfinitiveGameSetNumber(input.dataset.infinitiveGameSet);
      if (getInfinitiveGameState().mode === "leaderboard") {
        renderInfinitiveGameLeaderboardView({ listId, setNumber });
      } else {
        renderInfinitiveGameSetup({ listId, setNumber, playerName });
      }
    });
  });
  modal.querySelector("[data-infinitive-game-start]")?.addEventListener("click", startInfinitiveGameFromSetup);
  modal.querySelector("[data-infinitive-game-submit]")?.addEventListener("click", submitInfinitiveGameGuess);
  modal.querySelector("[data-infinitive-game-reveal-shape]")?.addEventListener("click", revealInfinitiveGameShape);
  modal.querySelector("[data-infinitive-game-first-letter]")?.addEventListener("click", revealInfinitiveGameFirstLetter);
  modal.querySelector("[data-infinitive-game-clue]")?.addEventListener("click", showInfinitiveGameClue);
  modal.querySelector("[data-infinitive-game-input]")?.addEventListener("input", (e) => {
    const input = e.currentTarget;
    input.value = normalizeInfinitiveGameInputValue(input.value || "");
  });
  modal.querySelector("[data-infinitive-game-input]")?.addEventListener("keydown", (e) => {
    const input = e.currentTarget;
    if (handleSpanishCharShortcut(e, input)) return;
    if (isSecondTrailingSpace(e, input)) {
      e.preventDefault();
      submitInfinitiveGameGuess();
      return;
    }
    if (e.key !== "Enter") return;
    e.preventDefault();
    submitInfinitiveGameGuess();
  });
  modal.querySelector("[data-infinitive-game-setup]")?.addEventListener("click", () => {
    const game = getInfinitiveGameState();
    renderInfinitiveGameSetup({
      listId: game.listId,
      setNumber: game.setNumber,
      playerName: game.playerName
    });
  });
  modal.querySelector("[data-infinitive-game-retry]")?.addEventListener("click", () => {
    startInfinitiveGameFromSetup();
  });
  modal.querySelector("[data-infinitive-game-missed]")?.addEventListener("click", () => {
    const game = getInfinitiveGameState();
    startInfinitiveGameStudyRun(getInfinitiveGameMissedEntries(game), game, {
      message: "Missed-verbs study run. This score will not be posted to the leaderboard."
    });
  });
  modal.querySelector("[data-infinitive-game-missed-helped]")?.addEventListener("click", () => {
    const game = getInfinitiveGameState();
    startInfinitiveGameStudyRun(getInfinitiveGameReviewEntries(game, { includeHelped: true }), game, {
      message: "Missed and helped-verbs study run. This score will not be posted to the leaderboard."
    });
  });
  modal.querySelector("[data-infinitive-game-leaderboard]")?.addEventListener("click", () => {
    const game = getInfinitiveGameState();
    const setup = document.querySelector("#practiceModal input[data-infinitive-game-list]")
      ? getInfinitiveGameSetupFromModal()
      : game;
    renderInfinitiveGameLeaderboardView({
      listId: setup.listId,
      setNumber: setup.setNumber
    });
  });
  modal.querySelector("[data-infinitive-game-refresh]")?.addEventListener("click", () => {
    const setup = getInfinitiveGameSetupFromModal();
    const game = getInfinitiveGameState();
    game.listId = setup.listId;
    game.setNumber = setup.setNumber;
    game.leaderboardStatus = "loading";
    game.leaderboardMessage = "";
    game.leaderboardData = null;
    renderInfinitiveGameLeaderboardView({ ...setup, skipLoad: true });
    loadInfinitiveGameLeaderboardOnline(setup.listId, setup.setNumber);
  });
  modal.querySelector("[data-practice-submit]")?.addEventListener("click", submitPracticeAttempt);
  modal.querySelectorAll("[data-practice-setup]").forEach(btn => {
    btn.addEventListener("click", () => {
      resetPracticeChallengeWeekDefault();
      renderPracticeSetup(PRACTICE_STATE.verbKey || CURRENT_VERB_KEY, { useCurrentChallengeDefault: true });
    });
  });
  modal.querySelectorAll("[data-leaderboard-setup]").forEach(btn => {
    btn.addEventListener("click", () => renderLeaderboardSetup(PRACTICE_STATE.verbKey || CURRENT_VERB_KEY));
  });
  modal.querySelector("[data-combined-leaderboard-filters]")?.addEventListener("click", renderCombinedLeaderboardFilters);
  modal.querySelector("[data-combined-leaderboard-refresh]")?.addEventListener("click", () => {
    viewCombinedLeaderboard(PRACTICE_STATE.combinedLeaderboardFilters);
  });
  modal.querySelector("[data-combined-leaderboard-apply]")?.addEventListener("click", () => {
    const filters = getCombinedLeaderboardFiltersFromModal();
    if (!filters) return;
    viewCombinedLeaderboard(filters);
  });
  modal.querySelector("[data-combined-leaderboard-clear]")?.addEventListener("click", clearCombinedLeaderboardFilters);
  modal.querySelector("[data-combined-leaderboard-cancel]")?.addEventListener("click", renderCombinedLeaderboardView);
  modal.querySelectorAll("[data-combined-leaderboard-try]").forEach(btn => {
    btn.addEventListener("click", () => {
      const attemptId = btn.dataset.combinedLeaderboardTry || "";
      const entry = (PRACTICE_STATE.combinedLeaderboardData?.entries || [])
        .find(item => String(item.attemptId || "") === attemptId);
      startPracticeFromCombinedEntry(entry);
    });
  });
  modal.querySelector("[data-leaderboard-refresh]")?.addEventListener("click", () => {
    viewPracticeLeaderboard(
      PRACTICE_STATE.verbKey || CURRENT_VERB_KEY,
      PRACTICE_STATE.selectedKeys,
      PRACTICE_STATE.verbKeys
    );
  });
  modal.querySelector("[data-leaderboard-start-practice]")?.addEventListener("click", () => {
    renderPracticeIntro(
      PRACTICE_STATE.verbKey || CURRENT_VERB_KEY,
      PRACTICE_STATE.selectedKeys,
      PRACTICE_STATE.verbKeys
    );
  });
  modal.querySelector("[data-practice-retry]")?.addEventListener("click", () => {
    startPracticeAttempt(
      PRACTICE_STATE.verbKey || CURRENT_VERB_KEY,
      PRACTICE_STATE.selectedKeys,
      PRACTICE_STATE.verbKeys
    );
  });
  modal.querySelectorAll("[data-practice-summary]").forEach(btn => {
    btn.addEventListener("click", renderPracticeSummary);
  });
  modal.querySelectorAll("[data-practice-reset-session]").forEach(btn => {
    btn.addEventListener("click", resetPracticeSession);
  });
  modal.querySelector("[data-practice-random-next]")?.addEventListener("click", () => {
    updatePracticeNextFilters();
    startRandomPracticeVerb();
  });
  modal.querySelectorAll("[data-practice-next-pattern], [data-practice-next-tag]").forEach(select => {
    select.addEventListener("change", updatePracticeNextFilters);
  });
  modal.querySelectorAll(".practiceInput").forEach(input => {
    input.addEventListener("input", () => {
      if (hasDoubleTrailingSpace(input)) {
        focusNextPracticeInput(modal, input);
        return;
      }
      PRACTICE_STATE.inputs[input.dataset.practiceInputKey] = normalizeUserCellInput(input.value || "");
    });
    input.addEventListener("blur", () => {
      syncPracticeInputValue(input);
    });
    input.addEventListener("keydown", (e) => {
      if (handleSpanishCharShortcut(e, input)) return;
      if (isSecondTrailingSpace(e, input)) {
        e.preventDefault();
        focusNextPracticeInput(modal, input);
        return;
      }
      if (e.key !== "Enter") return;
      e.preventDefault();
      focusNextPracticeInput(modal, input, { submitAtEnd: true });
    });
  });
}

function bindDetailActivityLaunch(detailRoot) {
  detailRoot.querySelectorAll("[data-detail-action]").forEach(button => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (ACTIVE_EDITOR) commitInlineEdit(0);
      hidePopover();
      handleSidebarAction(button.dataset.detailAction);
    });
  });
}

function openWeeklyCourseIntro() {
  resetPracticeChallengeWeekDefault();
  const appliedChallenge = applyCurrentPracticeChallengeDefault();
  if (appliedChallenge?.verbKeys?.length) {
    renderPracticeIntro(
      appliedChallenge.verbKeys[0],
      PRACTICE_STATE.selectedKeys,
      appliedChallenge.verbKeys,
      { next: "setup" }
    );
    return;
  }
  renderPracticeSetup(CURRENT_VERB_KEY, { useCurrentChallengeDefault: true });
}

function openInitialPracticeSetup() {
  if (isPracticeOverlayOpen()) return;
  openWeeklyCourseIntro();
}

function saveDraftSnapshot() {
  const snapshot = {
    id: `snap_${Date.now()}`,
    created_at: new Date().toISOString(),
    selected_verb_key: CURRENT_VERB_KEY,
    draft: CURRENT_VERB_KEY ? deepClone(APP_STATE.drafts[CURRENT_VERB_KEY] || { inputs: {} }) : { inputs: {} },
    check: CURRENT_VERB_KEY ? deepClone(APP_STATE.check_results[CURRENT_VERB_KEY] || null) : null
  };
  APP_STATE.snapshots.push(snapshot);
  if (APP_STATE.snapshots.length > 100) APP_STATE.snapshots.shift();
  scheduleSave();
  alert("Draft snapshot saved.");
}

function exportStateBackup() {
  const payload = {
    version: BACKUP_VERSION,
    exported_at: new Date().toISOString(),
    app_state: coerceState(APP_STATE)
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ivc-practice-backup-v1.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function importStateBackup() {
  if (!IMPORT_INPUT) {
    IMPORT_INPUT = document.createElement("input");
    IMPORT_INPUT.type = "file";
    IMPORT_INPUT.accept = "application/json";
    IMPORT_INPUT.style.display = "none";
    document.body.appendChild(IMPORT_INPUT);
    IMPORT_INPUT.addEventListener("change", async () => {
      const file = IMPORT_INPUT.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        APP_STATE = coerceState(parsed.app_state || parsed);
        hydrateCustomData();
        CURRENT_VERB_KEY = APP_STATE.ui.selected_verb_key || null;
        saveStateNow();
        const q = document.getElementById("q");
        q.value = APP_STATE.ui.search_text || "";
        renderList(q.value || "");
        alert("Backup imported.");
      } catch {
        alert("Unable to import backup JSON.");
      } finally {
        IMPORT_INPUT.value = "";
      }
    });
  }
  IMPORT_INPUT.click();
}

function parseModelByUserInput(input) {
  const cleaned = cleanText(input);
  if (!cleaned) return null;
  const byIdMatch = cleaned.match(/^#?(\d{1,6})$/);
  if (byIdMatch) {
    const idNum = Number(byIdMatch[1]);
    return getAllVerbs().find(v => Number(v.id) === idNum) || null;
  }
  return findVerbByInfinitive(cleaned);
}

function setModelForCurrentCustomVerb() {
  const verb = findVerbByKey(CURRENT_VERB_KEY);
  if (!verb || verb._source !== "custom") {
    alert("Model assignment applies to custom verbs only.");
    return;
  }
  const currentModel = findVerbByKey(verb.model_verb_ref);
  const promptText = currentModel
    ? `Current model: ${currentModel.infinitive}. Enter model infinitive or #id (blank clears).`
    : "Enter model verb infinitive or #id (blank clears).";
  const answer = prompt(promptText, currentModel ? currentModel.infinitive : "");
  if (answer === null) return;
  const cleaned = cleanText(answer);
  if (!cleaned) {
    verb.model_verb_ref = "";
    verb.updated_at = new Date().toISOString();
    persistCustomData();
    alert("Model cleared.");
    return;
  }
  const model = parseModelByUserInput(cleaned);
  if (!model) {
    alert("Model verb not found.");
    return;
  }
  verb.model_verb_ref = model._key;
  verb.updated_at = new Date().toISOString();
  persistCustomData();
  alert(`Model set to ${model.infinitive}.`);
}

function splitInfinitive(infinitive) {
  const raw = cleanText(infinitive).toLowerCase();
  const reflexive = raw.endsWith("se");
  const base = reflexive ? raw.slice(0, -2) : raw;
  const normalizedBase = base.normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const ending = /(?:ar|er|ir)$/.test(normalizedBase) ? normalizedBase.slice(-2) : "";
  const stem = ending ? base.slice(0, -2) : base;
  return { raw, reflexive, base, ending, stem };
}

function replaceLastOccurrence(text, search, replacement) {
  const idx = text.lastIndexOf(search);
  if (idx < 0) return text;
  return text.slice(0, idx) + replacement + text.slice(idx + search.length);
}

function applyStemMutation(stem, type) {
  if (!stem) return stem;
  if (type === "base") return stem;
  if (type === "o_ue" && stem.includes("o")) return replaceLastOccurrence(stem, "o", "ue");
  if (type === "e_ie" && stem.includes("e")) return replaceLastOccurrence(stem, "e", "ie");
  if (type === "e_i" && stem.includes("e")) return replaceLastOccurrence(stem, "e", "i");
  if (type === "u_ue" && stem.includes("u")) return replaceLastOccurrence(stem, "u", "ue");
  if (type === "i_ie" && stem.includes("i")) return replaceLastOccurrence(stem, "i", "ie");
  return stem;
}

function guessRegularParticiple(infinitive) {
  const parts = splitInfinitive(infinitive);
  if (parts.ending === "ar") return `${parts.stem}ado`;
  if (parts.ending === "er" || parts.ending === "ir") return `${parts.stem}ido`;
  return parts.base;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function transformModelFormToTarget(modelForm, modelVerb, targetVerb, options = {}) {
  let out = modelForm || "";
  let changed = false;
  const modelParts = splitInfinitive(modelVerb.infinitive);
  const targetParts = splitInfinitive(targetVerb.infinitive);
  const modelPart = cleanText(modelVerb.past_participle || guessRegularParticiple(modelVerb.infinitive));
  const targetPart = options.useRegularParticiple
    ? guessRegularParticiple(targetVerb.infinitive)
    : cleanText(targetVerb.past_participle || guessRegularParticiple(targetVerb.infinitive));

  function replaceWord(from, to) {
    if (!from || from === to) return;
    const rx = new RegExp(`\\b${escapeRegExp(from)}\\b`, "gi");
    const next = out.replace(rx, to);
    if (next !== out) {
      out = next;
      changed = true;
    }
  }

  replaceWord(modelVerb.infinitive.toLowerCase(), targetVerb.infinitive.toLowerCase());
  replaceWord(modelPart.toLowerCase(), targetPart.toLowerCase());
  if (!changed && modelParts.stem && targetParts.stem && modelParts.stem !== targetParts.stem) {
    const stemRx = new RegExp(`(^|[^\\p{L}])${escapeRegExp(modelParts.stem)}([\\p{L}]+)`, "giu");
    const next = out.replace(stemRx, (_, prefix, suffix) => `${prefix}${targetParts.stem}${suffix}`);
    if (next !== out) {
      out = next;
      changed = true;
    }
  }
  if (!changed && modelParts.stem && targetParts.stem) {
    const mutationTypes = ["o_ue", "e_ie", "e_i", "u_ue", "i_ie"];
    mutationTypes.forEach(type => {
      const modelStemVariant = applyStemMutation(modelParts.stem, type);
      const targetStemVariant = applyStemMutation(targetParts.stem, type);
      if (!modelStemVariant || !targetStemVariant || modelStemVariant === modelParts.stem) return;
      const rx = new RegExp(`(^|[^\\p{L}])${escapeRegExp(modelStemVariant)}([\\p{L}]*)`, "giu");
      const next = out.replace(rx, (_, prefix, suffix) => `${prefix}${targetStemVariant}${suffix}`);
      if (next !== out) {
        out = next;
        changed = true;
      }
    });
  }
  return { value: cleanText(out), changed };
}

function generateAnswerKeyFromModel(targetVerb, modelVerb) {
  const modelExpected = getExpectedMap(modelVerb) || buildCanonicalCellMap(modelVerb);
  const output = {};
  let total = 0;
  let changed = 0;
  getVerbCellOrder(targetVerb).forEach(cellKey => {
    const src = modelExpected[cellKey] || "";
    if (cellKey === imperativeCellKey("yo")) {
      output[cellKey] = "--";
      total += 1;
      changed += 1;
      return;
    }
    const transformed = transformModelFormToTarget(src, modelVerb, targetVerb);
    output[cellKey] = transformed.value;
    total += 1;
    if (transformed.changed) changed += 1;
  });
  return { map: output, confidence: total ? changed / total : 0 };
}

function hasAnswerKey(verb) {
  return !!(verb && verb.answer_key && Object.keys(verb.answer_key).length);
}

function answerKeyHasModelLeak(verb, modelVerb) {
  if (!verb || !modelVerb || !hasAnswerKey(verb)) return false;
  const modelMap = getExpectedMap(modelVerb) || buildCanonicalCellMap(modelVerb);
  return getVerbCellOrder(verb).some(cellKey => {
    if (cellKey === imperativeCellKey("yo")) return false;
    const ownVal = normalizeForMatch(verb.answer_key[cellKey] || "");
    const modelVal = normalizeForMatch(modelMap[cellKey] || "");
    if (!ownVal || !modelVal) return false;
    return ownVal === modelVal;
  });
}

function draftExactlyMatchesAnswerKey(verbKey, answerKeyMap) {
  const inputs = APP_STATE.drafts?.[verbKey]?.inputs;
  if (!inputs || !answerKeyMap) return false;
  const keys = Object.keys(answerKeyMap);
  if (!keys.length) return false;
  return keys.every(cellKey => {
    if (!Object.prototype.hasOwnProperty.call(inputs, cellKey)) return false;
    return normalizeForMatch(inputs[cellKey] || "") === normalizeForMatch(answerKeyMap[cellKey] || "");
  });
}

function autoGenerateMissingCustomAnswerKeys() {
  let generatedCount = 0;
  let repairedCount = 0;
  CUSTOM_DATA.forEach(verb => {
    if (!verb || verb._source !== "custom") return;
    if (!verb.model_verb_ref || verb.locked) return;
    const model = findVerbByKey(verb.model_verb_ref);
    if (!model) return;
    const missingKey = !hasAnswerKey(verb);
    const missingHeaderForms = !missingKey && (
      !Object.prototype.hasOwnProperty.call(verb.answer_key || {}, gerundCellKey()) ||
      !Object.prototype.hasOwnProperty.call(verb.answer_key || {}, participleCellKey())
    );
    const leakedKey = !missingKey && verb.source_tag === "slang_seed" && answerKeyHasModelLeak(verb, model);
    if (!missingKey && !missingHeaderForms && !leakedKey) return;
    const previousKey = hasAnswerKey(verb) ? deepClone(verb.answer_key) : null;
    const generated = generateAnswerKeyFromModel(verb, model);
    if (!generated || !generated.map || !Object.keys(generated.map).length) return;
    const shouldRefreshDraft = leakedKey && previousKey && draftExactlyMatchesAnswerKey(verb._key, previousKey);
    verb.answer_key = generated.map;
    verb.key_confidence = generated.confidence;
    verb.key_needs_review = generated.confidence < 0.85;
    verb.updated_at = new Date().toISOString();
    if (shouldRefreshDraft) {
      APP_STATE.drafts[verb._key] = {
        inputs: deepClone(generated.map),
        updated_at: verb.updated_at
      };
      delete APP_STATE.check_results[verb._key];
    }
    if (missingKey) generatedCount += 1;
    if (leakedKey) repairedCount += 1;
  });
  if (generatedCount || repairedCount) {
    persistCustomData();
    scheduleSave();
    console.info(`Auto-generated ${generatedCount} and repaired ${repairedCount} custom answer keys.`);
  }
}

function generateModelKeyForCurrentCustomVerb() {
  const verb = findVerbByKey(CURRENT_VERB_KEY);
  if (!verb || verb._source !== "custom") {
    alert("Answer-key generation applies to custom verbs only.");
    return;
  }
  if (!verb.model_verb_ref) {
    alert("Assign a model verb before generating an answer key.");
    return;
  }
  const model = findVerbByKey(verb.model_verb_ref);
  if (!model) {
    alert("Model verb not found.");
    return;
  }
  const generated = generateAnswerKeyFromModel(verb, model);
  verb.answer_key = generated.map;
  verb.key_confidence = generated.confidence;
  verb.key_needs_review = generated.confidence < 0.85;
  verb.updated_at = new Date().toISOString();
  persistCustomData();
  alert(`Generated answer key from ${model.infinitive}. Confidence ${(generated.confidence * 100).toFixed(1)}%${verb.key_needs_review ? " (needs review)." : "."}`);
}

function finalizeCurrentCustomVerb() {
  const verb = findVerbByKey(CURRENT_VERB_KEY);
  if (!verb || verb._source !== "custom") {
    alert("Finalize applies to custom verbs only.");
    return;
  }
  const entry = {
    custom_verb_id: Number(verb.id),
    snapshot: {
      verb: stripCustomForState(verb),
      draft: deepClone(APP_STATE.drafts[verb._key] || { inputs: {} }),
      check: deepClone(APP_STATE.check_results[verb._key] || null)
    },
    finalized_at: new Date().toISOString(),
    status: "pending_review"
  };
  APP_STATE.pending_queue.push(entry);
  verb.locked = true;
  verb.finalized_at = entry.finalized_at;
  verb.updated_at = entry.finalized_at;
  persistCustomData();
  scheduleSave();
  renderDetail(verb._key);
  alert(`Custom verb finalized and queued. Pending queue: ${APP_STATE.pending_queue.length}.`);
}

function importSlangStarterSet() {
  let added = 0;
  SLANG_STARTER_12.forEach(item => {
    if (findVerbByInfinitive(item.infinitive)) return;
    const hydrated = hydrateCustomVerb(createCustomVerbRecord(item.infinitive, "slang_seed"));
    if (!hydrated) return;
    hydrated.meaning_en = item.meaning_en || "";
    const model = findVerbByInfinitive(item.model);
    if (model) {
      hydrated.model_verb_ref = model._key;
      const modelNotes = (model.pattern_notes || []).map(cleanText).filter(Boolean);
      if (modelNotes.length && !(hydrated.pattern_notes || []).length) {
        hydrated.pattern_notes = deepClone(modelNotes);
      }
      const generated = generateAnswerKeyFromModel(hydrated, model);
      if (generated && generated.map && Object.keys(generated.map).length) {
        hydrated.answer_key = generated.map;
        hydrated.key_confidence = generated.confidence;
        hydrated.key_needs_review = generated.confidence < 0.85;
      }
    }
    CUSTOM_DATA.push(hydrated);
    added += 1;
  });
  APP_STATE.seed_imported.slang12 = true;
  persistCustomData();
  scheduleSave();
  alert(added ? `Imported ${added} slang starter custom verbs.` : "No new slang starters imported.");
}

function computeGlobalFormFloors(measureWithStyle, formSample) {
  if (GLOBAL_FORM_FLOORS) return GLOBAL_FORM_FLOORS;
  const floors = {
    sF1: Infinity,
    sF2: Infinity,
    cF1: Infinity,
    cF2: Infinity
  };

  CORE_DATA.forEach(v => {
    let s1 = 0;
    let s2 = 0;
    let c1 = 0;
    let c2 = 0;

    getOrderedTenseKeys(v.simple).forEach(k => {
      const t = v.simple[k] || {};
      (t.singular || []).forEach(val => {
        if (!val) return;
        s1 = Math.max(s1, measureWithStyle(formSample, val));
      });
      (t.plural || []).forEach(val => {
        if (!val) return;
        s2 = Math.max(s2, measureWithStyle(formSample, val));
      });
    });

    getOrderedTenseKeys(v.compound).forEach(k => {
      const t = v.compound[k] || {};
      (t.singular || []).forEach(val => {
        if (!val) return;
        c1 = Math.max(c1, measureWithStyle(formSample, val));
      });
      (t.plural || []).forEach(val => {
        if (!val) return;
        c2 = Math.max(c2, measureWithStyle(formSample, val));
      });
    });

    floors.sF1 = Math.min(floors.sF1, s1 || floors.sF1);
    floors.sF2 = Math.min(floors.sF2, s2 || floors.sF2);
    floors.cF1 = Math.min(floors.cF1, c1 || floors.cF1);
    floors.cF2 = Math.min(floors.cF2, c2 || floors.cF2);
  });

  GLOBAL_FORM_FLOORS = {
    sF1: Number.isFinite(floors.sF1) ? floors.sF1 : 120,
    sF2: Number.isFinite(floors.sF2) ? floors.sF2 : 150,
    cF1: Number.isFinite(floors.cF1) ? floors.cF1 : 180,
    cF2: Number.isFinite(floors.cF2) ? floors.cF2 : 210
  };
  return GLOBAL_FORM_FLOORS;
}

function computeGlobalHeaderFloors(measureWithStyle, chipSample) {
  if (GLOBAL_HEADER_FLOORS) return GLOBAL_HEADER_FLOORS;
  const floors = {
    gerund: Infinity,
    participle: Infinity
  };

  CORE_DATA.forEach(v => {
    const ger = cleanText(v.gerund || "");
    const part = cleanText(v.past_participle || "");
    if (ger) floors.gerund = Math.min(floors.gerund, measureWithStyle(chipSample, ger));
    if (part) floors.participle = Math.min(floors.participle, measureWithStyle(chipSample, part));
  });

  GLOBAL_HEADER_FLOORS = {
    gerund: Number.isFinite(floors.gerund) ? floors.gerund : 64,
    participle: Number.isFinite(floors.participle) ? floors.participle : 64
  };
  return GLOBAL_HEADER_FLOORS;
}

function getAppLayoutZoom() {
  const raw = window.getComputedStyle(document.body).zoom;
  const zoom = parseFloat(raw || "1");
  return Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
}

function computeGridWidths(detailRoot) {
  const layoutZoom = getAppLayoutZoom();
  const meas = document.createElement("span");
  meas.style.position = "absolute";
  meas.style.left = "-99999px";
  meas.style.top = "-99999px";
  meas.style.whiteSpace = "nowrap";
  meas.style.visibility = "hidden";
  document.body.appendChild(meas);

  function measureWithStyle(sampleEl, text) {
    const cs = window.getComputedStyle(sampleEl);
    meas.style.fontFamily = cs.fontFamily;
    meas.style.fontSize = cs.fontSize;
    meas.style.fontWeight = cs.fontWeight;
    meas.style.fontStyle = cs.fontStyle;
    meas.style.fontVariant = cs.fontVariant;
    meas.textContent = text;
    return Math.ceil(meas.getBoundingClientRect().width / layoutZoom);
  }

  const formSample = detailRoot.querySelector('section.side .formBtn[data-cell-key]') || detailRoot.querySelector(".formBtn[data-cell-key]");
  const pronSample = detailRoot.querySelector("tbody tr td:nth-child(1)");
  if (!formSample || !pronSample) {
    meas.remove();
    return;
  }

  let maxP1 = 0;
  let maxP2 = 0;
  detailRoot.querySelectorAll("tbody tr td:nth-child(1)").forEach(td => {
    const t = (td.textContent || "").trim();
    if (!t) return;
    maxP1 = Math.max(maxP1, measureWithStyle(pronSample, t));
  });
  detailRoot.querySelectorAll("tbody tr td:nth-child(3)").forEach(td => {
    const t = (td.textContent || "").trim();
    if (!t) return;
    maxP2 = Math.max(maxP2, measureWithStyle(pronSample, t));
  });

  function measureForms(sectionSel, colIdx) {
    let maxW = 0;
    detailRoot.querySelectorAll(sectionSel + ` tbody tr td:nth-child(${colIdx}) .formBtn`).forEach(btn => {
      const t = (btn.textContent || "").trim();
      if (!t) return;
      maxW = Math.max(maxW, measureWithStyle(formSample, t));
    });
    return maxW;
  }

  const sF1 = measureForms('section.side[data-side="simple"]', 2);
  const sF2 = measureForms('section.side[data-side="simple"]', 4);
  const cF1 = measureForms('section.side[data-side="compound"]', 2);
  const cF2 = measureForms('section.side[data-side="compound"]', 4);
  const floors = computeGlobalFormFloors(measureWithStyle, formSample);
  const chipSample = detailRoot.querySelector(".chipFormBtn") || formSample;
  const headerFloors = computeGlobalHeaderFloors(measureWithStyle, chipSample);

  const sF1Clamped = Math.max(sF1, floors.sF1);
  const sF2Clamped = Math.max(sF2, floors.sF2);
  const cF1Clamped = Math.max(cF1, floors.cF1);
  const cF2Clamped = Math.max(cF2, floors.cF2);

  const pronBuf = 18;
  const formBuf = 30;
  detailRoot.style.setProperty("--p1W", (maxP1 + pronBuf) + "px");
  detailRoot.style.setProperty("--p2W", (maxP2 + pronBuf) + "px");
  detailRoot.style.setProperty("--sF1W", (sF1Clamped + formBuf) + "px");
  detailRoot.style.setProperty("--sF2W", (sF2Clamped + formBuf) + "px");
  detailRoot.style.setProperty("--cF1W", (cF1Clamped + formBuf) + "px");
  detailRoot.style.setProperty("--cF2W", (cF2Clamped + formBuf) + "px");
  detailRoot.style.setProperty("--gerundMinW", (headerFloors.gerund + 6) + "px");
  detailRoot.style.setProperty("--partMinW", (headerFloors.participle + 6) + "px");

  const simpleSide = detailRoot.querySelector('section.side[data-side="simple"]');
  const compoundSide = detailRoot.querySelector('section.side[data-side="compound"]');
  if (simpleSide && compoundSide) {
    detailRoot.style.setProperty("--simpleSideW", Math.ceil(simpleSide.getBoundingClientRect().width / layoutZoom) + "px");
    detailRoot.style.setProperty("--compoundSideW", Math.ceil(compoundSide.getBoundingClientRect().width / layoutZoom) + "px");
  }

  meas.remove();
}

function runAutoWidths(detailEl) {
  const doIt = () => requestAnimationFrame(() => computeGridWidths(detailEl));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(doIt).catch(doIt);
  else setTimeout(doIt, 0);
}

function queueSidebarSync() {
  if (SIDEBAR_SYNC_RAF) cancelAnimationFrame(SIDEBAR_SYNC_RAF);
  SIDEBAR_SYNC_RAF = requestAnimationFrame(() => {
    SIDEBAR_SYNC_RAF = 0;
    syncSidebarHeight();
  });
}

function ensureMainCardLayoutObserver() {
  if (MAIN_CARD_RESIZE_OBSERVER || typeof ResizeObserver === "undefined") return;
  const mainCard = document.querySelector("main.card");
  if (!mainCard) return;
  MAIN_CARD_RESIZE_OBSERVER = new ResizeObserver(() => {
    queueSidebarSync();
  });
  MAIN_CARD_RESIZE_OBSERVER.observe(mainCard);
}

function syncSidebarHeight() {
  const listCard = document.querySelector(".listCard");
  const mainCard = document.querySelector("main.card");
  const helperCard = document.querySelector(".helperCard");
  const row = document.querySelector(".row");
  const search = listCard?.querySelector(".search");
  const list = document.getElementById("list");
  const layoutZoom = getAppLayoutZoom();
  if (!listCard || !mainCard || !search || !list) return;
  if (window.matchMedia("(max-width: 900px)").matches) {
    listCard.style.height = "";
    listCard.style.maxHeight = "";
    list.style.height = "";
    list.style.maxHeight = "";
    if (helperCard) {
      helperCard.style.height = "";
      helperCard.style.width = "";
    }
    return;
  }

  // First, settle helper width to the remaining horizontal space.
  if (helperCard) {
    const rowGap = row ? (parseFloat(window.getComputedStyle(row).columnGap || "10") || 10) : 10;
    const rowRect = row ? row.getBoundingClientRect() : null;
    const available = Math.max(0, document.documentElement.clientWidth - (rowRect ? rowRect.left : 0) - (12 * layoutZoom));
    const used = Math.ceil(listCard.getBoundingClientRect().width) + Math.ceil(mainCard.getBoundingClientRect().width) + (rowGap * layoutZoom * 2);
    const helperWidth = Math.max(0, Math.min(425, (available - used) / layoutZoom));
    helperCard.style.width = `${Math.floor(helperWidth)}px`;
  }

  // Then lock sidebar and helper heights to the final rendered main-card height.
  const targetHeight = Math.ceil((mainCard.getBoundingClientRect().height || mainCard.offsetHeight || 0) / layoutZoom);
  if (!targetHeight) return;
  const searchHeight = Math.ceil((search.getBoundingClientRect().height || search.offsetHeight || 0) / layoutZoom);
  const listHeight = Math.max(120, targetHeight - searchHeight);

  listCard.style.height = `${targetHeight}px`;
  listCard.style.maxHeight = `${targetHeight}px`;
  list.style.height = `${listHeight}px`;
  list.style.maxHeight = `${listHeight}px`;
  if (helperCard) helperCard.style.height = `${targetHeight}px`;
}

function closeFilterDropdowns(exceptRoot = null) {
  FILTER_DROPDOWNS.forEach(ctx => {
    if (exceptRoot && ctx.root === exceptRoot) return;
    ctx.menu.classList.remove("open");
    ctx.button.setAttribute("aria-expanded", "false");
  });
}

function updateFilterDropdownUI(ctx) {
  if (!ctx || !ctx.select) return;
  const selected = Array.from(ctx.select.options).find(opt => opt.value === ctx.select.value) || ctx.select.options[0];
  ctx.label.textContent = selected ? (selected.textContent || "") : "";
  ctx.menu.querySelectorAll(".filterDropdownOption").forEach(btn => {
    const isActive = btn.dataset.value === ctx.select.value;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });
}

function setupFilterDropdown(root) {
  const selectId = root.dataset.selectId;
  const select = selectId ? document.getElementById(selectId) : root.querySelector("select");
  const button = root.querySelector(".filterDropdownBtn");
  const label = root.querySelector(".filterDropdownText");
  const menu = root.querySelector(".filterDropdownMenu");
  if (!select || !button || !label || !menu) return null;

  menu.innerHTML = "";
  Array.from(select.options).forEach(opt => {
    const optionBtn = document.createElement("button");
    optionBtn.type = "button";
    optionBtn.className = "filterDropdownOption";
    optionBtn.dataset.value = opt.value;
    optionBtn.setAttribute("role", "option");
    optionBtn.textContent = opt.textContent || "";
    optionBtn.addEventListener("click", () => {
      select.value = opt.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      closeFilterDropdowns();
      button.focus();
    });
    menu.appendChild(optionBtn);
  });

  const ctx = { root, select, button, label, menu };

  button.addEventListener("click", (e) => {
    e.preventDefault();
    const isOpen = menu.classList.contains("open");
    if (isOpen) {
      closeFilterDropdowns();
      return;
    }
    closeFilterDropdowns(root);
    menu.classList.add("open");
    button.setAttribute("aria-expanded", "true");
  });

  button.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeFilterDropdowns();
      return;
    }
    if (!["Enter", " ", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    if (!menu.classList.contains("open")) {
      closeFilterDropdowns(root);
      menu.classList.add("open");
      button.setAttribute("aria-expanded", "true");
    }
    const active = menu.querySelector(".filterDropdownOption.is-active");
    const first = menu.querySelector(".filterDropdownOption");
    (active || first)?.focus();
  });

  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeFilterDropdowns();
      button.focus();
      return;
    }
    if (e.key === "Tab") {
      closeFilterDropdowns();
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const options = Array.from(menu.querySelectorAll(".filterDropdownOption"));
    if (!options.length) return;
    const idx = options.indexOf(document.activeElement);
    if (idx < 0) {
      options[0].focus();
      return;
    }
    const nextIdx = e.key === "ArrowDown"
      ? (idx + 1) % options.length
      : (idx - 1 + options.length) % options.length;
    options[nextIdx].focus();
  });

  select.addEventListener("change", () => updateFilterDropdownUI(ctx));
  updateFilterDropdownUI(ctx);
  return ctx;
}

function initFilterDropdowns() {
  FILTER_DROPDOWNS = Array.from(document.querySelectorAll(".filterDropdown"))
    .map(setupFilterDropdown)
    .filter(Boolean);
}

function refreshFilterDropdowns() {
  FILTER_DROPDOWNS.forEach(updateFilterDropdownUI);
}

const pop = document.getElementById("popover");
const popClose = document.getElementById("popClose");

function getPopoverEnglishTranslation(meta, tenseNumber) {
  const infinitive = cleanText(meta?.verb || "").toLowerCase();
  if (infinitive !== "abatir" || tenseNumber !== "1") return "";

  const key = `${meta.person || ""}-${meta.number || ""}`;
  const translations = {
    "1-sg": {
      simple: "I knock down / overthrow / throw down.",
      progressive: "I am knocking down / overthrowing / throwing down."
    },
    "2-sg": {
      simple: "You knock down / overthrow / throw down.",
      progressive: "You are knocking down / overthrowing / throwing down."
    },
    "3-sg": {
      simple: "He / she knocks down / overthrows / throws down.",
      progressive: "He / she is knocking down / overthrowing / throwing down."
    },
    "1-pl": {
      simple: "We knock down / overthrow / throw down.",
      progressive: "We are knocking down / overthrowing / throwing down."
    },
    "2-pl": {
      simple: "You all knock down / overthrow / throw down.",
      progressive: "You all are knocking down / overthrowing / throwing down."
    },
    "3-pl": {
      simple: "They knock down / overthrow / throw down.",
      progressive: "They are knocking down / overthrowing / throwing down."
    }
  };

  const entry = translations[key];
  if (!entry) return "";

  return `
    <div class="popSectionTitle">English translation</div>
    <div class="popTranslationRows">
      <div class="popTranslationRow">
        <div class="popTranslationLabel">Simple</div>
        <div>${escapeHtml(entry.simple)}</div>
      </div>
      <div class="popTranslationRow">
        <div class="popTranslationLabel">Ongoing</div>
        <div>${escapeHtml(entry.progressive)}</div>
      </div>
    </div>
  `;
}

function showPopover(anchorEl, meta) {
  const layoutZoom = getAppLayoutZoom();
  const rect = anchorEl.getBoundingClientRect();
  const pad = 10;
  const num = (meta.tense.match(/^\d+/) || [""])[0];
  const label = meta.tense.replace(/^\d+\s*/, "");
  const key = `${meta.person}-${meta.number}`;
  const pron = PRONOUNS[key] || "";
  const personLabel = meta.person
    ? `${meta.person} (${meta.person === "1" ? "first" : meta.person === "2" ? "second" : "third"})${pron ? ` — ${pron}` : ""}`
    : "—";
  const numberLabel = meta.number === "sg" ? "singular" : meta.number === "pl" ? "plural" : "—";
  const hint = meta.tense === "Gerund"
    ? "Gerund form."
    : meta.tense === "Participle"
      ? "Past participle form."
      : (num ? (TENSE_HINTS[num] || "Tip: Add a short explanation here for this tense.") : "Imperative form.");
  const translationHost = document.getElementById("popTranslation");
  const translationHtml = getPopoverEnglishTranslation(meta, num);
  const regularExpected = cleanText(meta.regularExpected || "");
  const regularCompareHtml = regularExpected && formsDifferFromRegular(meta.form, regularExpected)
    ? `
      <div class="popCompare">
        <div class="popSectionTitle">Regular pattern comparison</div>
        <div class="popCompareRows">
          <div class="popCompareRow">
            <div class="popCompareLabel">Actual</div>
            <div class="popCompareValue">${renderCellText(meta.form, regularExpected)}</div>
          </div>
          <div class="popCompareRow">
            <div class="popCompareLabel">Regular</div>
            <div class="popCompareValue popCompareValue--regular">${escapeHtml(regularExpected)}</div>
          </div>
        </div>
      </div>
    `
    : "";

  document.getElementById("popWord").textContent = meta.form;
  document.getElementById("popVerb").textContent = meta.verb;
  document.getElementById("popTense").textContent = num ? `${num} · ${label}` : label;
  document.getElementById("popPerson").textContent = personLabel;
  document.getElementById("popNumber").textContent = numberLabel;
  document.getElementById("popHint").innerHTML = `${hint}${regularCompareHtml}`;
  if (translationHost) {
    translationHost.hidden = !translationHtml;
    translationHost.innerHTML = translationHtml || "";
  }

  pop.style.display = "block";
  pop.setAttribute("aria-hidden", "false");

  const popRect = pop.getBoundingClientRect();
  let x = rect.left;
  let y = rect.bottom + 8;
  if (x + popRect.width > window.innerWidth - pad) x = window.innerWidth - popRect.width - pad;
  if (x < pad) x = pad;
  if (y + popRect.height > window.innerHeight - pad) y = rect.top - popRect.height - 8;
  if (y < pad) y = pad;
  pop.style.left = Math.round(x / layoutZoom) + "px";
  pop.style.top = Math.round(y / layoutZoom) + "px";
}

function hidePopover() {
  pop.style.display = "none";
  pop.setAttribute("aria-hidden", "true");
}

function isTypingContext(target) {
  if (!target || typeof target.closest !== "function") return false;
  if (target.closest(".popover")) return true;
  if (target.closest(".filterDropdown")) return true;
  if (target.closest("input, textarea, select, button, a[href], [tabindex]:not([tabindex='-1'])")) return true;
  if (target.closest("[contenteditable=''], [contenteditable='true']")) return true;
  return false;
}

function focusFirstEntryFieldFromKeyboard() {
  const verb = findVerbByKey(CURRENT_VERB_KEY);
  if (!verb) return false;
  const cells = getEditableCellsForNavigation(verb._key);
  if (!cells.length) return false;
  const first = cells.find(el => el.dataset.cellKey === gerundCellKey()) || cells[0];
  if (!first) return false;
  startInlineEdit(first, verb);
  return true;
}

function shouldClearSelectionFromClick(target) {
  if (!target || typeof target.closest !== "function") return false;
  const detail = document.getElementById("detail");
  if (!detail || !detail.contains(target)) return false;

  if (target.closest(".formBtn, .tenseTitleBtn, .tenseCollapseBtn, .close, .chipFormBtn")) return false;
  if (target.closest("button, input, select, textarea, a, [contenteditable=''], [contenteditable='true']")) return false;
  if (target.closest(".popover, .filterDropdown")) return false;
  return true;
}

function handleShortcut(e) {
  return;
}

popClose.addEventListener("click", hidePopover);

document.addEventListener("keydown", handlePracticeOverlaySpanishShortcutCapture, true);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isPracticeOverlayOpen()) {
    e.preventDefault();
    if (!PRACTICE_STATE.modalLocked) hidePracticeModal();
    return;
  }
  if (isPracticeOverlayOpen()) return;
  if (e.key === "Escape" && pop.style.display !== "none") hidePopover();
  if (
    (e.key === "Tab" || e.code === "Tab" || e.keyCode === 9) &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.metaKey &&
    !e.shiftKey &&
    !ACTIVE_EDITOR &&
    !ACTIVE_HELP_CONTEXT &&
    !isTypingContext(e.target)
  ) {
    e.preventDefault();
    e.stopPropagation();
    focusFirstEntryFieldFromKeyboard();
    return;
  }
  handleShortcut(e);
});

document.addEventListener("click", (e) => {
  if (shouldClearSelectionFromClick(e.target)) {
    clearActiveTenseSelection();
  }

  const insideFilter = e.target && typeof e.target.closest === "function" && e.target.closest(".filterDropdown");
  if (!insideFilter) closeFilterDropdowns();

  if (pop.style.display === "none") return;
  if (pop.contains(e.target)) return;
  if (e.target.classList && e.target.classList.contains("formBtn")) return;
  hidePopover();
});

document.getElementById("q").addEventListener("input", (e) => {
  renderList(e.target.value);
});
document.getElementById("filterPattern")?.addEventListener("change", () => {
  renderList(document.getElementById("q").value || "");
});
document.getElementById("filterTag")?.addEventListener("change", () => {
  renderList(document.getElementById("q").value || "");
});

document.addEventListener("DOMContentLoaded", () => {
  const q = document.getElementById("q");
  const patternFilter = document.getElementById("filterPattern");
  const tagFilter = document.getElementById("filterTag");
  const tenseSelection = document.getElementById("tenseSelection");
  const beginnerTensesBtn = document.getElementById("tenseSelectionBeginner");
  const intermediateTensesBtn = document.getElementById("tenseSelectionIntermediate");
  const allTensesBtn = document.getElementById("tenseSelectionAll");
  renderTenseHelper(null);
  q.value = APP_STATE.ui.search_text || "";
  if (patternFilter) patternFilter.value = APP_STATE.ui.pattern_filter || "all";
  if (tagFilter) tagFilter.value = APP_STATE.ui.tag_filter || "all";
  renderTenseSelectionControls();
  tenseSelection?.addEventListener("toggle", queueSidebarSync);
  beginnerTensesBtn?.addEventListener("click", () => setTenseSelection(DEFAULT_BEGINNER_TENSE_KEYS));
  intermediateTensesBtn?.addEventListener("click", () => setTenseSelection(INTERMEDIATE_TENSE_KEYS));
  allTensesBtn?.addEventListener("click", () => setTenseSelection(TENSE_SELECTION_ALL_KEYS));
  initFilterDropdowns();
  refreshFilterDropdowns();
  renderList(q.value || "");
  bindSidebarNavigation();
  setTimeout(openInitialPracticeSetup, 0);
  ensureMainCardLayoutObserver();
  queueSidebarSync();
  window.addEventListener("load", () => {
    const detail = document.getElementById("detail");
    if (detail) runAutoWidths(detail);
    ensureMainCardLayoutObserver();
    queueSidebarSync();
  }, { once: true });
});

window.addEventListener("resize", () => {
  const detail = document.getElementById("detail");
  if (detail) runAutoWidths(detail);
  queueSidebarSync();
});
