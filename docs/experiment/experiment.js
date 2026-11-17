// Expérience de vérification catégorielle + jugements de typicalité.
// Voir README.md pour le protocole. Paramètres d'URL : ?mode=pilot | ?mode=test
"use strict";

const jsPsych = initJsPsych();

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
const CAT_DE = { oiseau: "d'oiseau", fruit: "de fruit", meuble: "de meuble", sport: "de sport", plat: "de plat", "métier": "de métier" };

jsPsych.data.addProperties({ participant: PARTICIPANT, session_type: SESSION_TYPE, device: DEVICE,
  screen_w: window.innerWidth, screen_h: window.innerHeight });

let VERSION = null; // "courte" | "longue"

// ---------- Écran trop petit ----------
const tooSmall = {
  timeline: [{ type: jsPsychHtmlButtonResponse, choices: [],
    stimulus: "<p>Votre écran est trop petit pour cette expérience (moins de 320 px de large). Merci d'utiliser un téléphone plus grand ou un ordinateur.</p>" }],
  conditional_function: () => window.innerWidth < 320,
};

// ---------- Consentement ----------
const consent = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `
    <h2>Catégories et mots</h2>
    <p>Merci de votre intérêt ! Cette expérience fait partie d'un projet du cours
    <i>Approches expérimentales de la cognition</i> (École polytechnique).</p>
    <ul>
      <li>Durée : <b>environ 5 minutes</b> (version courte) ou 10 minutes (version longue), au choix.</li>
      <li>Vous verrez des mots et déciderez s'ils appartiennent à une catégorie, puis noterez quelques exemples.</li>
      <li>La participation est <b>volontaire et anonyme</b> : aucun nom ni e-mail n'est demandé. Vous pouvez arrêter à tout moment en fermant la page.</li>
      <li>Les réponses anonymes seront publiées sur GitHub et comparées à celles d'<b>agents d'intelligence artificielle</b> simulant des participants.</li>
      <li>Contact : ${CONTACT_EMAIL}</li>
    </ul>
    <p>Il vous faut un endroit calme, sans interruption.</p>`,
  choices: ["J'accepte de participer"],
  data: { phase: "consent" },
};

const versionChoice = {
  type: jsPsychHtmlButtonResponse,
  stimulus: "<p>Quelle version préférez-vous ?</p>",
  choices: ["Courte (~5 min)", "Longue (~10 min)"],
  data: { phase: "version" },
  on_finish: (d) => {
    VERSION = d.response === 0 ? "courte" : "longue";
    jsPsych.data.addProperties({ version: VERSION });
  },
};

// ---------- Profil + TIPI ----------
const profile = {
  type: jsPsychSurveyMultiChoice,
  preamble: "<p>Quelques questions sur vous (anonymes).</p>",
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
const TIPI_LABELS = ["1<br>Pas du tout d'accord", "2", "3", "4", "5", "6", "7<br>Tout à fait d'accord"];
const tipi = {
  type: jsPsychSurveyLikert,
  preamble: "<p><b>Je me vois comme quelqu'un de…</b><br><small>(1 = pas du tout d'accord, 7 = tout à fait d'accord)</small></p>",
  questions: TIPI_ITEMS.map((t, i) => ({ prompt: t, labels: TIPI_LABELS, name: `tipi_${i + 1}`, required: true })),
  button_label: "Continuer",
  data: { phase: "tipi" },
};

// ---------- Essai de vérification ----------
function verificationTrial(stim, phase) {
  const html = `<div class="word">${stim.item.toUpperCase()}</div><div class="cat">est-ce ${CAT_ARTICLE[stim.category].replace(/ (\S+)$/, " <b>$1</b>")} ?</div>`;
  const common = {
    stimulus: html,
    trial_duration: DEADLINE_MS,
    data: { phase, item_id: stim.item_id, category: stim.category, cat_type: stim.cat_type, item: stim.item,
            is_member: Number(stim.is_member), foil_type: stim.foil_type },
  };
  const response = IS_MOBILE
    ? { type: jsPsychHtmlButtonResponse, choices: ["NON", "OUI"], css_classes: ["mobile-resp"],
        on_finish: (d) => scoreTrial(d, d.response === null ? null : (d.response === 1 ? "oui" : "non")), ...common }
    : { type: jsPsychHtmlKeyboardResponse, choices: [KEY_OUI, KEY_NON],
        on_finish: (d) => scoreTrial(d, d.response === null ? null : (d.response === KEY_OUI ? "oui" : "non")), ...common };
  return [
    { type: jsPsychHtmlKeyboardResponse, stimulus: '<div class="fixation">+</div>', choices: "NO_KEYS",
      trial_duration: FIXATION_MS, data: { phase: "fixation" } },
    response,
  ];
}

function scoreTrial(d, answer) {
  d.answer = answer;
  d.timeout = answer === null;
  d.correct = answer === null ? false : (answer === "oui") === (d.is_member === 1);
}

const tooSlow = {
  timeline: [{ type: jsPsychHtmlKeyboardResponse, stimulus: '<p class="slow">Trop lent !</p>', choices: "NO_KEYS",
    trial_duration: 700, data: { phase: "feedback" } }],
  conditional_function: () => jsPsych.data.get().last(1).values()[0].timeout === true,
};

const practiceFeedback = {
  type: jsPsychHtmlKeyboardResponse, choices: "NO_KEYS", trial_duration: 800, data: { phase: "feedback" },
  stimulus: () => {
    const last = jsPsych.data.get().last(1).values()[0];
    if (last.timeout) return '<p class="slow">Trop lent !</p>';
    return last.correct ? '<p class="feedback-ok">Correct</p>' : '<p class="feedback-err">Erreur</p>';
  },
};

const responseHelp = IS_MOBILE
  ? "<p>Touchez <b>OUI</b> (pouce droit) ou <b>NON</b> (pouce gauche) en bas de l'écran.</p>"
  : `<div class="keys"><span><span class="key">N</span> = non</span><span><span class="key">Y</span> = oui</span></div>
     <p>Gardez deux doigts posés sur <b>Y</b> et <b>N</b> pendant toute l'expérience.</p>`;

const verifInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => `
    <p>Vous allez voir un mot et une catégorie, par exemple :</p>
    <div class="word">MOINEAU</div><div class="cat">est-ce un <b>oiseau</b> ?</div>
    <p>Répondez <b>le plus vite possible</b>, sans faire d'erreurs : <b>oui</b> si c'est un membre de la catégorie, <b>non</b> sinon.</p>
    ${responseHelp}
    <p>On commence par un court entraînement.</p>`,
  choices: ["Commencer l'entraînement"],
  data: { phase: "instructions" },
};

const PRACTICE = [
  ["voiture", 1], ["bateau", 1], ["trottinette", 1], ["fourchette", 0], ["lion", 0], ["avion", 1],
].map(([item, m], k) => ({ item_id: `pra_${k}`, category: "véhicule", cat_type: "entrainement", item, is_member: m, foil_type: m ? "" : "entrainement" }));

const practiceLoop = {
  timeline: [
    { timeline: PRACTICE.flatMap((s) => [...verificationTrial(s, "practice"), practiceFeedback]) },
    { type: jsPsychHtmlButtonResponse, stimulus: "<p>Fin de l'entraînement.</p>",
      choices: ["Refaire l'entraînement", "Commencer l'expérience"], data: { phase: "practice_end" } },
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
    if (b > 0) timeline.push({ type: jsPsychHtmlButtonResponse, stimulus: "<p>Petite pause. Continuez quand vous êtes prêt(e).</p>",
      choices: ["Continuer"], data: { phase: "pause" } });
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
  stimulus: `<p>Dernière partie. Pour chaque membre d'une catégorie, indiquez <b>à quel point c'est un bon exemple</b> de cette catégorie.</p>
    <p>1 = très mauvais exemple, 7 = excellent exemple. Il n'y a pas de bonne réponse : donnez votre impression.</p>`,
  choices: ["Commencer"],
  data: { phase: "instructions" },
};

function ratingTrial(s) {
  return {
    type: jsPsychHtmlButtonResponse,
    css_classes: ["rating"],
    stimulus: `<p class="cat">Dans quelle mesure</p><div class="word">${s.item}</div><p class="cat">est-il un bon exemple <b>${CAT_DE[s.category]}</b> ?</p>`,
    choices: ["1", "2", "3", "4", "5", "6", "7"],
    prompt: '<div class="scale-labels"><span>très mauvais exemple</span><span>excellent exemple</span></div>',
    data: { phase: "rating", item_id: s.item_id, category: s.category, cat_type: s.cat_type, item: s.item },
    on_finish: (d) => { d.rating = d.response === null ? null : d.response + 1; },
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
    return `<h2>Merci beaucoup !</h2>
      ${failed ? "<p><b>Attention :</b> l'envoi des données a échoué. Pourriez-vous l'indiquer par e-mail ? Merci !</p>" : "<p>Vos réponses ont bien été enregistrées.</p>"}
      <p>Le but : les membres <i>typiques</i> d'une catégorie (moineau → oiseau) sont reconnus plus vite que les membres <i>atypiques</i>
      (autruche → oiseau) (Rosch, 1975). Nous comparons aussi vos jugements à ceux d'agents d'IA simulant des personnes.</p>
      <p>Votre code anonyme : <b>${PARTICIPANT}</b>. Vous pouvez fermer la page.</p>`;
  },
  choices: [],
  data: { phase: "debrief" },
  on_load: () => { if (SESSION_TYPE === "test") console.log(jsPsych.data.get().csv()); },
};

jsPsych.run([tooSmall, consent, versionChoice, profile, tipi, verifInstructions, practiceLoop,
  mainPhase, ratingInstructions, ratingPhase, save, debrief]);
