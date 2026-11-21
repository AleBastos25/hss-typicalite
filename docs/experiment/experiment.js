// Expérience de vérification catégorielle + jugements de typicalité.
// Voir README.md pour le protocole. Paramètres d'URL : ?mode=pilot | ?mode=test
"use strict";

const jsPsych = initJsPsych({ show_progress_bar: true, auto_update_progress_bar: false, message_progress_bar: "" });

// Progression = essais chronométrés + notes faits / total de la version choisie
let DONE = 0, TOTAL = 1;
const tick = () => { DONE += 1; jsPsych.progressBar.progress = Math.min(1, DONE / TOTAL); };

// ---------- Paramètres ----------
const FIXATION_MS = 500;
const DEADLINE_MS = 2500;
const params = new URLSearchParams(window.location.search);
const SESSION_TYPE = ["pilot", "test"].includes(params.get("mode")) ? params.get("mode") : "real";
const IS_MOBILE = window.matchMedia("(pointer: coarse)").matches || /Mobi|Android|iPhone/i.test(navigator.userAgent);
const DEVICE = IS_MOBILE ? "mobile" : "ordinateur";
const PARTICIPANT = "P-" + Math.random().toString(36).slice(2, 6).toUpperCase();
const KEY_OUI = "y", KEY_NON = "n";

const CAT_ARTICLE = { oiseau: "un oiseau", fruit: "un fruit", meuble: "un meuble", sport: "un sport", plat: "un plat", "métier": "un métier", "véhicule": "un véhicule" };
const KEY_REMINDER = IS_MOBILE ? "" :
  '<div class="rappel"><span><span class="touche">N</span>non</span><span><span class="touche">Y</span>oui</span></div>';
const CAT_DE = { oiseau: "d'oiseau", fruit: "de fruit", meuble: "de meuble", sport: "de sport", plat: "de plat", "métier": "de métier" };

jsPsych.data.addProperties({ participant: PARTICIPANT, session_type: SESSION_TYPE, device: DEVICE,
  screen_w: window.innerWidth, screen_h: window.innerHeight });

let VERSION = null; // "courte" | "longue"

// ---------- Écran trop petit ----------
const tooSmall = {
  timeline: [{ type: jsPsychHtmlButtonResponse, choices: [],
    stimulus: "<p>Cet écran fait moins de 320 px de large : les mots ne s'afficheraient pas correctement. Ouvrez le lien sur un téléphone plus grand ou un ordinateur.</p>" }],
  conditional_function: () => window.innerWidth < 320,
};

// ---------- Consentement ----------
const consent = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `
    <h1 class="titre">Un moineau est-il <span class="cat-encre">un oiseau</span> ?</h1>
    <p>Vous allez répondre à ce genre de question, le plus vite possible, puis noter quelques exemples.
    C'est une expérience de sciences cognitives menée dans le cadre d'un cours de l'École polytechnique.</p>
    <ul class="faits">
      <li>5 minutes, ou 10 si vous choisissez la version longue.</li>
      <li>Anonyme : ni nom ni e-mail. Vous pouvez arrêter à tout moment en fermant la page.</li>
      <li>Les réponses anonymes seront publiées sur GitHub et comparées à celles d'agents d'intelligence artificielle qui simulent des participants.</li>
    </ul>
    <p class="discret">Installez-vous au calme, sans interruption. Une question : ${CONTACT_EMAIL}</p>`,
  choices: ["J'accepte et je commence"],
  data: { phase: "consent" },
};

const versionChoice = {
  type: jsPsychHtmlButtonResponse,
  stimulus: "<h1 class=\"titre\">Combien de temps avez-vous ?</h1>",
  // Ordre : la version complète en premier et mise en avant ; la version courte reste disponible, plus discrète.
  choices: ["Je fais l'expérience complète<small>10 minutes, deux fois plus de mots : vos réponses pèsent plus dans les résultats</small>", "Plutôt 5 minutes"],
  css_classes: ["choix"],
  data: { phase: "version" },
  on_finish: (d) => {
    VERSION = d.response === 0 ? "longue" : "courte";
    const n = STIMULI.filter((s) => VERSION === "longue" || s.short);
    TOTAL = n.length + n.filter((s) => Number(s.is_member) === 1).length;
    jsPsych.data.addProperties({ version: VERSION });
  },
};

// ---------- Profil + TIPI ----------
const profile = {
  type: jsPsychSurveyMultiChoice,
  preamble: "<h1 class=\"titre\">Qui êtes-vous ?</h1><p class=\"discret\">Quatre questions, en tranches larges, pour comparer les réponses entre profils.</p>",
  questions: [
    { name: "age", prompt: "Âge", options: ["18–20 ans", "21–23 ans", "24 ans ou plus"], required: true },
    { name: "langue", prompt: "Langue maternelle", options: ["Français", "Autre"], required: true },
    { name: "pays", prompt: "Pays où vous avez grandi", options: ["France", "Autre pays francophone", "Autre pays"], required: true },
    { name: "domaine", prompt: "Domaine d'études principal", options: ["Mathématiques", "Physique", "Informatique", "Chimie / biologie", "Économie", "Autre"], required: true },
  ],
  button_label: "Continuer",
  data: { phase: "profile" },
};

const TIPI_ITEMS = [
  "extraverti(e), enthousiaste", "critique, querelleur(se)", "digne de confiance, autodiscipliné(e)",
  "anxieux(se), facilement contrarié(e)", "ouvert(e) aux nouvelles expériences, complexe", "réservé(e), calme",
  "sympathique, chaleureux(se)", "désorganisé(e), négligent(e)", "calme, émotionnellement stable",
  "conventionnel(le), peu créatif(ve)",
];
const TIPI_LABELS = ["1", "2", "3", "4", "5", "6", "7"];
const tipi = {
  type: jsPsychSurveyLikert,
  preamble: `<h1 class="titre">Je me vois comme quelqu'un de…</h1>
    <div class="likert-bornes"><span>1 : pas du tout d'accord</span><span>7 : tout à fait d'accord</span></div>`,
  questions: TIPI_ITEMS.map((t, i) => ({ prompt: t, labels: TIPI_LABELS, name: `tipi_${i + 1}`, required: true })),
  button_label: "Continuer",
  data: { phase: "tipi" },
};

// ---------- Essai de vérification ----------
function verificationTrial(stim, phase) {
  const html = `<div class="mot">${stim.item}</div><div class="question">est-ce ${CAT_ARTICLE[stim.category].replace(/ (\S+)$/, " <b>$1</b>")} ?</div>${KEY_REMINDER}`;
  const common = {
    stimulus: html,
    trial_duration: DEADLINE_MS,
    css_classes: IS_MOBILE ? ["uni", "mobile-resp"] : ["uni"],
    data: { phase, item_id: stim.item_id, category: stim.category, cat_type: stim.cat_type, item: stim.item,
            is_member: Number(stim.is_member), foil_type: stim.foil_type },
  };
  const response = IS_MOBILE
    ? { type: jsPsychHtmlButtonResponse, choices: ["Non", "Oui"],
        on_finish: (d) => scoreTrial(d, d.response === null ? null : (d.response === 1 ? "oui" : "non")), ...common }
    : { type: jsPsychHtmlKeyboardResponse, choices: [KEY_OUI, KEY_NON],
        on_finish: (d) => scoreTrial(d, d.response === null ? null : (d.response === KEY_OUI ? "oui" : "non")), ...common };
  return [
    { type: jsPsychHtmlKeyboardResponse, stimulus: '<div class="fixation">+</div>' + KEY_REMINDER, choices: "NO_KEYS",
      trial_duration: FIXATION_MS, css_classes: ["uni"], data: { phase: "fixation" } },
    response,
  ];
}

function scoreTrial(d, answer) {
  d.answer = answer;
  d.timeout = answer === null;
  d.correct = answer === null ? false : (answer === "oui") === (d.is_member === 1);
  if (d.phase === "main") tick();
}

const tooSlow = {
  timeline: [{ type: jsPsychHtmlKeyboardResponse, stimulus: '<p class="retour lent">Trop lent</p>', choices: "NO_KEYS",
    trial_duration: 700, css_classes: ["uni"], data: { phase: "feedback" } }],
  conditional_function: () => jsPsych.data.get().last(1).values()[0].timeout === true,
};

const practiceFeedback = {
  type: jsPsychHtmlKeyboardResponse, choices: "NO_KEYS", trial_duration: 800, css_classes: ["uni"], data: { phase: "feedback" },
  stimulus: () => {
    const last = jsPsych.data.get().last(1).values()[0];
    if (last.timeout) return '<p class="retour lent">Trop lent</p>';
    return last.correct ? '<p class="retour ok">Correct</p>' : '<p class="retour err">Erreur</p>';
  },
};

const responseHelp = IS_MOBILE
  ? "<p>Touchez <b>Oui</b> avec le pouce droit, <b>Non</b> avec le pouce gauche. Les deux boutons sont en bas de l'écran.</p>"
  : "<p>Appuyez sur <span class=\"touche\">Y</span> pour oui, <span class=\"touche\">N</span> pour non. Gardez un doigt sur chaque touche.</p>";

const verifInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => `
    <h1 class="titre">Oui ou non, le plus vite possible</h1>
    <div class="exemple"><div class="mot">moineau</div><div class="question">est-ce un <b>oiseau</b> ?</div></div>
    <p>Répondez oui si le mot fait partie de la catégorie, non sinon. Allez vite, mais sans vous tromper.</p>
    ${responseHelp}
    <p class="discret">Six essais d'entraînement d'abord, avec correction.</p>`,
  choices: ["Commencer l'entraînement"],
  data: { phase: "instructions" },
};

const PRACTICE = [
  ["voiture", 1], ["bateau", 1], ["trottinette", 1], ["fourchette", 0], ["lion", 0], ["avion", 1],
].map(([item, m], k) => ({ item_id: `pra_${k}`, category: "véhicule", cat_type: "entrainement", item, is_member: m, foil_type: m ? "" : "entrainement" }));

const practiceLoop = {
  timeline: [
    { timeline: PRACTICE.flatMap((s) => [...verificationTrial(s, "practice"), practiceFeedback]) },
    { type: jsPsychHtmlButtonResponse, stimulus: "<h1 class=\"titre\">Entraînement terminé</h1><p>Désormais, plus de correction : seul un « trop lent » s'affiche si vous dépassez 2,5 secondes.</p>",
      choices: ["Refaire l'entraînement", "Commencer"], data: { phase: "practice_end" } },
  ],
  loop_function: (data) => data.values().slice(-1)[0].response === 0,
};

function mainBlocks(version) {
  const stims = STIMULI.filter((s) => version === "longue" || s.short);
  const shuffled = jsPsych.randomization.shuffle(stims);
  const nBlocks = version === "longue" ? 2 : 1;
  const per = Math.ceil(shuffled.length / nBlocks);
  const timeline = [];
  for (let b = 0; b < nBlocks; b++) {
    if (b > 0) timeline.push({ type: jsPsychHtmlButtonResponse, stimulus: "<h1 class=\"titre\">Pause</h1><p>Vous êtes à mi-chemin. Reprenez quand vous voulez.</p>",
      choices: ["Reprendre"], data: { phase: "pause" } });
    for (const s of shuffled.slice(b * per, (b + 1) * per)) timeline.push(...verificationTrial(s, "main"), tooSlow);
  }
  return timeline;
}

// Les deux versions sont construites d'avance ; seule celle choisie est exécutée.
const byVersion = (version, timeline) => ({ timeline, conditional_function: () => VERSION === version });
const mainPhase = { timeline: [byVersion("courte", mainBlocks("courte")), byVersion("longue", mainBlocks("longue"))] };

// ---------- Jugements de typicalité ----------
const ratingInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<h1 class="titre">Dernière partie : notez chaque exemple</h1>
    <p>Un moineau est un oiseau, une autruche aussi, mais le moineau semble un « meilleur » exemple.
    Notez de 1 (très mauvais exemple) à 7 (excellent exemple). Pas de chrono, pas de bonne réponse : donnez votre impression.</p>`,
  choices: ["Noter les exemples"],
  data: { phase: "instructions" },
};

function ratingTrial(s) {
  return {
    type: jsPsychHtmlButtonResponse,
    css_classes: ["uni", "echelle"],
    stimulus: `<div class="mot">${s.item}</div><div class="question">est-ce un bon exemple <b>${CAT_DE[s.category]}</b> ?</div>`,
    choices: ["1", "2", "3", "4", "5", "6", "7"],
    prompt: '<div class="bornes"><span>très mauvais</span><span>excellent</span></div>',
    data: { phase: "rating", item_id: s.item_id, category: s.category, cat_type: s.cat_type, item: s.item },
    on_finish: (d) => { d.rating = d.response === null ? null : d.response + 1; tick(); },
  };
}
const ratingsFor = (version) => jsPsych.randomization.shuffle(
  STIMULI.filter((s) => Number(s.is_member) === 1 && (version === "longue" || s.short))).map(ratingTrial);
const ratingPhase = { timeline: [byVersion("courte", ratingsFor("courte")), byVersion("longue", ratingsFor("longue"))] };

// ---------- Sauvegarde + fin ----------
const save = {
  timeline: [{
    type: jsPsychPipe,
    action: "save",
    experiment_id: DATAPIPE_ID,
    filename: () => `${SESSION_TYPE === "real" ? "" : SESSION_TYPE + "_"}${PARTICIPANT}_${Date.now()}.csv`,
    data_string: () => jsPsych.data.get().csv(),
    wait_message: "<p>Enregistrement des réponses… merci de ne pas fermer la page.</p>",
  }],
  conditional_function: () => DATAPIPE_ID !== "" && SESSION_TYPE !== "test",
};

const debrief = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => {
    const failed = jsPsych.data.get().filter({ trial_type: "pipe" }).values().some((d) => d.success === false);
    return `<h1 class="titre">Merci !</h1>
      ${failed ? `<p>Vos réponses n'ont pas pu être envoyées (problème de connexion). Écrivez à ${CONTACT_EMAIL} en indiquant le code ${PARTICIPANT}.</p>` : "<p>Vos réponses sont enregistrées. Vous pouvez fermer la page.</p>"}
      <p>Ce que nous mesurons : on reconnaît plus vite qu'un moineau est un oiseau qu'une autruche, parce que le moineau est plus proche
      de l'idée qu'on se fait d'un oiseau (Rosch, 1975). Nous posons aussi les mêmes questions à des intelligences artificielles,
      pour voir si elles « pensent » les catégories comme nous.</p>
      <p class="discret">Votre code anonyme : ${PARTICIPANT}. Le lien vers l'expérience peut circuler librement.</p>`;
  },
  choices: [],
  data: { phase: "debrief" },
  on_load: () => { if (SESSION_TYPE === "test") console.log(jsPsych.data.get().csv()); },
};

jsPsych.run([tooSmall, consent, versionChoice, profile, tipi, verifInstructions, practiceLoop,
  mainPhase, ratingInstructions, ratingPhase, save, debrief]);
