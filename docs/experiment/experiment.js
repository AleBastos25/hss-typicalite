// Expérience de vérification catégorielle + jugements de typicalité, en français, anglais ou portugais.
// Voir README.md pour le protocole. Paramètres d'URL : ?mode=pilot | ?mode=test
"use strict";

const jsPsych = initJsPsych({ show_progress_bar: true, auto_update_progress_bar: false, message_progress_bar: "" });

// Progression = essais chronométrés + notes faits / total de la version choisie
let DONE = 0, TOTAL = 1;
const tick = () => { DONE += 1; jsPsych.progressBar.progress = Math.min(1, DONE / TOTAL); };

// Sauvegarde : à chaque pause, à la fin des essais chronométrés et à la fin. Chaque point de sauvegarde envoie
// un fichier cumulatif <code>_<étape>.csv vers le script Google (collecte/apps_script.gs) ; l'analyse garde le plus avancé.
function saveNode(tag) {
  return {
    timeline: [{
      type: jsPsychCallFunction,
      async: true,
      func: (done) => {
        const filename = `${SESSION_TYPE === "real" ? "" : SESSION_TYPE + "_"}${PARTICIPANT}_${tag}.csv`;
        // text/plain évite la requête CORS préalable, que Apps Script ne gère pas.
        fetch(SAVE_URL, { method: "POST", headers: { "Content-Type": "text/plain" },
                          body: JSON.stringify({ filename, data: jsPsych.data.get().csv() }) })
          .then((r) => r.json()).then((r) => done({ success: r.ok === true }))
          .catch(() => done({ success: false }));
      },
      data: { phase: "save", save_tag: tag },
    }],
    conditional_function: () => SAVE_URL !== "" && SESSION_TYPE !== "test",
  };
}

// ---------- Paramètres ----------
const FIXATION_MS = 500;
const DEADLINE_MS = 4000;
const BLOCK_SIZE = { longue: 36, courte: 30 }; // une pause (et une sauvegarde) entre chaque bloc
const params = new URLSearchParams(window.location.search);
const SESSION_TYPE = ["pilot", "test"].includes(params.get("mode")) ? params.get("mode") : "real";
const IS_MOBILE = window.matchMedia("(pointer: coarse)").matches || /Mobi|Android|iPhone/i.test(navigator.userAgent);
const DEVICE = IS_MOBILE ? "mobile" : "ordinateur";
const PARTICIPANT = "P-" + Math.random().toString(36).slice(2, 6).toUpperCase();
const KEY_YES = "y", KEY_NO = "n"; // Y/N = yes/no ; la consigne française le rappelle explicitement

let LANG = "fr";      // "fr" | "en" | "pt"
let VERSION = null;   // "courte" | "longue"

jsPsych.data.addProperties({ participant: PARTICIPANT, session_type: SESSION_TYPE, device: DEVICE,
  screen_w: window.innerWidth, screen_h: window.innerHeight });

// ---------- Textes ----------
// Les catégories : question de vérification et question de typicalité, dans chaque langue.
const CAT = {
  fr: { oiseau: ["un <b>oiseau</b>", "<b>d'oiseau</b>"], fruit: ["un <b>fruit</b>", "<b>de fruit</b>"],
        meuble: ["un <b>meuble</b>", "<b>de meuble</b>"], sport: ["un <b>sport</b>", "<b>de sport</b>"],
        plat: ["un <b>plat</b>", "<b>de plat</b>"], "métier": ["un <b>métier</b>", "<b>de métier</b>"],
        "véhicule": ["un <b>véhicule</b>", ""] },
  en: { oiseau: ["a <b>bird</b>", "of a <b>bird</b>"], fruit: ["a <b>fruit</b>", "of a <b>fruit</b>"],
        meuble: ["a piece of <b>furniture</b>", "of <b>furniture</b>"], sport: ["a <b>sport</b>", "of a <b>sport</b>"],
        plat: ["a <b>dish</b>", "of a <b>dish</b>"], "métier": ["a <b>job</b>", "of a <b>job</b>"],
        "véhicule": ["a <b>vehicle</b>", ""] },
  pt: { oiseau: ["um <b>pássaro</b>", "de <b>pássaro</b>"], fruit: ["uma <b>fruta</b>", "de <b>fruta</b>"],
        meuble: ["um <b>móvel</b>", "de <b>móvel</b>"], sport: ["um <b>esporte</b>", "de <b>esporte</b>"],
        plat: ["um <b>prato</b>", "de <b>prato</b>"], "métier": ["uma <b>profissão</b>", "de <b>profissão</b>"],
        "véhicule": ["um <b>veículo</b>", ""] },
};

const T = {
  fr: {
    tooSmall: "Cet écran fait moins de 320 px de large : les mots ne s'afficheraient pas correctement. Ouvrez le lien sur un téléphone plus grand ou un ordinateur.",
    consent: (email) => `
      <h1 class="titre">Un moineau est-il <span class="cat-encre">un oiseau</span> ?</h1>
      <p>Vous allez répondre à ce genre de question, le plus vite possible, puis noter quelques exemples.
      C'est une expérience de sciences cognitives menée dans le cadre d'un cours de l'École polytechnique.</p>
      <ul class="faits">
        <li>10 minutes, ou 5 en version courte.</li>
        <li>Anonyme : ni nom ni e-mail. Vous pouvez arrêter à tout moment en fermant la page ; les réponses déjà données sont enregistrées à chaque pause.</li>
        <li>Les réponses anonymes seront publiées sur GitHub et comparées à celles d'agents d'intelligence artificielle qui simulent des participants.</li>
      </ul>
      <p class="discret">Installez-vous au calme, sans interruption. Une question : ${email}</p>`,
    accept: "J'accepte et je commence",
    versionTitle: "Combien de temps avez-vous ?",
    versionFull: "Je fais l'expérience complète<small>10 minutes, deux fois plus de mots : vos réponses pèsent plus dans les résultats</small>",
    versionShort: "Plutôt 5 minutes",
    profileTitle: "<h1 class=\"titre\">Qui êtes-vous ?</h1><p class=\"discret\">Quatre questions, en tranches larges, pour comparer les réponses entre profils.</p>",
    profileQ: [["Âge", ["18–20 ans", "21–23 ans", "24 ans ou plus"]],
               ["Langue maternelle", ["Français", "Anglais", "Portugais", "Autre"]],
               ["Pays où vous avez grandi", ["France", "Autre pays francophone", "Autre pays"]],
               ["Domaine d'études principal", ["Mathématiques", "Physique", "Informatique", "Chimie / biologie", "Économie", "Autre"]]],
    next: "Continuer",
    tipiTitle: `<h1 class="titre">Je me vois comme quelqu'un de…</h1>
      <div class="likert-bornes"><span>1 : pas du tout d'accord</span><span>7 : tout à fait d'accord</span></div>`,
    tipi: ["extraverti(e), enthousiaste", "critique, querelleur(se)", "digne de confiance, autodiscipliné(e)",
           "anxieux(se), facilement contrarié(e)", "ouvert(e) aux nouvelles expériences, complexe", "réservé(e), calme",
           "sympathique, chaleureux(se)", "désorganisé(e), négligent(e)", "calme, émotionnellement stable",
           "conventionnel(le), peu créatif(ve)"],
    question: (cat) => `est-ce ${CAT.fr[cat][0]} ?`,
    yes: "Oui", no: "Non", yesKey: "oui", noKey: "non",
    help: IS_MOBILE
      ? "<p>Touchez <b>Oui</b> avec le pouce droit, <b>Non</b> avec le pouce gauche. Les deux boutons sont en bas de l'écran.</p>"
      : "<p>Appuyez sur <span class=\"touche\">Y</span> pour oui, <span class=\"touche\">N</span> pour non. Gardez un doigt sur chaque touche.</p>",
    instrTitle: "Oui ou non, le plus vite possible",
    instrExample: "moineau",
    instrBody: "Répondez oui si le mot fait partie de la catégorie, non sinon. Allez vite, mais sans vous tromper.",
    instrPractice: "Six essais d'entraînement d'abord, avec correction.",
    startPractice: "Commencer l'entraînement",
    slow: "Trop lent", correct: "Correct", error: "Erreur",
    practiceEnd: "<h1 class=\"titre\">Entraînement terminé</h1><p>Désormais, plus de correction : seul un « trop lent » s'affiche si vous dépassez 4 secondes.</p>",
    redo: "Refaire l'entraînement", start: "Commencer",
    pause: (b, n) => `<h1 class="titre">Pause</h1><p>Bloc ${b} sur ${n} terminé, vos réponses sont enregistrées. Reprenez quand vous voulez.</p>`, resume: "Reprendre",
    ratingInstr: `<h1 class="titre">Dernière partie : notez chaque exemple</h1>
      <p>Un moineau est un oiseau, une autruche aussi, mais le moineau semble un « meilleur » exemple.
      Notez de 1 (très mauvais exemple) à 7 (excellent exemple). Pas de chrono, pas de bonne réponse : donnez votre impression.</p>`,
    ratingStart: "Noter les exemples",
    ratingQ: (cat) => `est-ce un bon exemple ${CAT.fr[cat][1]} ?`,
    ratingLow: "très mauvais", ratingHigh: "excellent", unknown: "Je ne connais pas ce mot",
    saving: "<p>Enregistrement des réponses… merci de ne pas fermer la page.</p>",
    debrief: (failed, email, pid) => `<h1 class="titre">Merci !</h1>
      ${failed ? `<p>Vos réponses n'ont pas pu être envoyées (problème de connexion). Écrivez à ${email} en indiquant le code ${pid}.</p>` : "<p>Vos réponses sont enregistrées. Vous pouvez fermer la page.</p>"}
      <p>Ce que nous mesurons : on reconnaît plus vite qu'un moineau est un oiseau qu'une autruche, parce que le moineau est plus proche
      de l'idée qu'on se fait d'un oiseau (Rosch, 1975). Nous posons aussi les mêmes questions à des intelligences artificielles,
      pour voir si elles « pensent » les catégories comme nous.</p>
      <p class="discret">Votre code anonyme : ${pid}. Le lien vers l'expérience peut circuler librement.</p>`,
  },
  en: {
    tooSmall: "This screen is narrower than 320 px, so the words would not display properly. Open the link on a larger phone or a computer.",
    consent: (email) => `
      <h1 class="titre">Is a sparrow <span class="cat-encre">a bird</span>?</h1>
      <p>You will answer questions like this one as fast as you can, then rate a few examples.
      This is a cognitive science experiment run for a course at École polytechnique.</p>
      <ul class="faits">
        <li>10 minutes, or 5 for the short version.</li>
        <li>Anonymous: no name, no email. You can stop at any time by closing the page; answers given so far are saved at each break.</li>
        <li>Anonymous answers will be published on GitHub and compared with those of artificial intelligence agents that simulate participants.</li>
      </ul>
      <p class="discret">Find a quiet place with no interruptions. Questions: ${email}</p>`,
    accept: "I agree and start",
    versionTitle: "How much time do you have?",
    versionFull: "I'll do the full experiment<small>10 minutes, twice as many words: your answers carry more weight in the results</small>",
    versionShort: "Just 5 minutes",
    profileTitle: "<h1 class=\"titre\">About you</h1><p class=\"discret\">Four questions, in broad ranges, to compare answers across profiles.</p>",
    profileQ: [["Age", ["18–20", "21–23", "24 or older"]],
               ["Native language", ["French", "English", "Portuguese", "Other"]],
               ["Country where you grew up", ["France", "Another French-speaking country", "Another country"]],
               ["Main field of study", ["Mathematics", "Physics", "Computer science", "Chemistry / biology", "Economics", "Other"]]],
    next: "Continue",
    tipiTitle: `<h1 class="titre">I see myself as…</h1>
      <div class="likert-bornes"><span>1: disagree strongly</span><span>7: agree strongly</span></div>`,
    // TIPI original (Gosling, Rentfrow & Swann, 2003)
    tipi: ["extraverted, enthusiastic", "critical, quarrelsome", "dependable, self-disciplined", "anxious, easily upset",
           "open to new experiences, complex", "reserved, quiet", "sympathetic, warm", "disorganized, careless",
           "calm, emotionally stable", "conventional, uncreative"],
    question: (cat) => `is it ${CAT.en[cat][0]}?`,
    yes: "Yes", no: "No", yesKey: "yes", noKey: "no",
    help: IS_MOBILE
      ? "<p>Tap <b>Yes</b> with your right thumb, <b>No</b> with your left thumb. Both buttons are at the bottom of the screen.</p>"
      : "<p>Press <span class=\"touche\">Y</span> for yes, <span class=\"touche\">N</span> for no. Keep one finger on each key.</p>",
    instrTitle: "Yes or no, as fast as you can",
    instrExample: "sparrow",
    instrBody: "Answer yes if the word belongs to the category, no otherwise. Be fast, but try not to make mistakes.",
    instrPractice: "Six practice trials first, with feedback.",
    startPractice: "Start practice",
    slow: "Too slow", correct: "Correct", error: "Wrong",
    practiceEnd: "<h1 class=\"titre\">Practice done</h1><p>From now on there is no feedback, except “too slow” if you take more than 4 seconds.</p>",
    redo: "Practice again", start: "Start",
    pause: (b, n) => `<h1 class="titre">Break</h1><p>Block ${b} of ${n} done, your answers are saved. Continue whenever you like.</p>`, resume: "Continue",
    ratingInstr: `<h1 class="titre">Last part: rate each example</h1>
      <p>A sparrow is a bird and so is an ostrich, but the sparrow feels like a “better” example.
      Rate from 1 (very poor example) to 7 (excellent example). No timer, no right answer: give your impression.</p>`,
    ratingStart: "Rate the examples",
    ratingQ: (cat) => `is it a good example ${CAT.en[cat][1]}?`,
    ratingLow: "very poor", ratingHigh: "excellent", unknown: "I don't know this word",
    saving: "<p>Saving your answers… please do not close this page.</p>",
    debrief: (failed, email, pid) => `<h1 class="titre">Thank you!</h1>
      ${failed ? `<p>Your answers could not be sent (connection problem). Please email ${email} with the code ${pid}.</p>` : "<p>Your answers are saved. You can close this page.</p>"}
      <p>What we measure: people recognise faster that a sparrow is a bird than that an ostrich is, because the sparrow is closer
      to our idea of a bird (Rosch, 1975). We also ask the same questions to artificial intelligences, to see whether they
      “think” about categories the way we do.</p>
      <p class="discret">Your anonymous code: ${pid}. Feel free to share the link.</p>`,
  },
  pt: {
    tooSmall: "Esta tela tem menos de 320 px de largura: as palavras não apareceriam direito. Abra o link num celular maior ou num computador.",
    consent: (email) => `
      <h1 class="titre">Um pardal é <span class="cat-encre">um pássaro</span>?</h1>
      <p>Você vai responder a perguntas como essa o mais rápido possível e depois dar nota a alguns exemplos.
      É um experimento de ciências cognitivas feito para uma disciplina da École polytechnique.</p>
      <ul class="faits">
        <li>10 minutos, ou 5 na versão curta.</li>
        <li>Anônimo: sem nome nem e-mail. Você pode parar a qualquer momento fechando a página; o que já respondeu é salvo a cada pausa.</li>
        <li>As respostas anônimas serão publicadas no GitHub e comparadas com as de agentes de inteligência artificial que simulam participantes.</li>
      </ul>
      <p class="discret">Fique num lugar tranquilo, sem interrupções. Dúvidas: ${email}</p>`,
    accept: "Aceito e começo",
    versionTitle: "Quanto tempo você tem?",
    versionFull: "Faço o experimento completo<small>10 minutos, o dobro de palavras: suas respostas pesam mais nos resultados</small>",
    versionShort: "Só 5 minutos",
    profileTitle: "<h1 class=\"titre\">Sobre você</h1><p class=\"discret\">Quatro perguntas, em faixas largas, para comparar respostas entre perfis.</p>",
    profileQ: [["Idade", ["18–20", "21–23", "24 ou mais"]],
               ["Língua materna", ["Francês", "Inglês", "Português", "Outra"]],
               ["País onde cresceu", ["França", "Outro país francófono", "Outro país"]],
               ["Área de estudo principal", ["Matemática", "Física", "Computação", "Química / biologia", "Economia", "Outra"]]],
    next: "Continuar",
    tipiTitle: `<h1 class="titre">Eu me vejo como alguém…</h1>
      <div class="likert-bornes"><span>1: discordo totalmente</span><span>7: concordo totalmente</span></div>`,
    tipi: ["extrovertido(a), entusiasmado(a)", "crítico(a), briguento(a)", "confiável, autodisciplinado(a)",
           "ansioso(a), facilmente chateado(a)", "aberto(a) a novas experiências, complexo(a)", "reservado(a), quieto(a)",
           "simpático(a), caloroso(a)", "desorganizado(a), descuidado(a)", "calmo(a), emocionalmente estável",
           "convencional, pouco criativo(a)"],
    question: (cat) => `é ${CAT.pt[cat][0]}?`,
    yes: "Sim", no: "Não", yesKey: "sim", noKey: "não",
    help: IS_MOBILE
      ? "<p>Toque <b>Sim</b> com o polegar direito, <b>Não</b> com o esquerdo. Os dois botões ficam embaixo da tela.</p>"
      : "<p>Aperte <span class=\"touche\">Y</span> para sim (<i>yes</i>), <span class=\"touche\">N</span> para não. Deixe um dedo em cada tecla.</p>",
    instrTitle: "Sim ou não, o mais rápido possível",
    instrExample: "pardal",
    instrBody: "Responda sim se a palavra faz parte da categoria, não caso contrário. Seja rápido, mas tente não errar.",
    instrPractice: "Primeiro, seis ensaios de treino, com correção.",
    startPractice: "Começar o treino",
    slow: "Lento demais", correct: "Certo", error: "Errado",
    practiceEnd: "<h1 class=\"titre\">Treino concluído</h1><p>A partir de agora não há correção, só um “lento demais” se você passar de 4 segundos.</p>",
    redo: "Refazer o treino", start: "Começar",
    pause: (b, n) => `<h1 class="titre">Pausa</h1><p>Bloco ${b} de ${n} concluído, suas respostas estão salvas. Continue quando quiser.</p>`, resume: "Continuar",
    ratingInstr: `<h1 class="titre">Última parte: dê nota a cada exemplo</h1>
      <p>Um pardal é um pássaro, um avestruz também, mas o pardal parece um exemplo “melhor”.
      Dê nota de 1 (péssimo exemplo) a 7 (excelente exemplo). Sem cronômetro, sem resposta certa: dê sua impressão.</p>`,
    ratingStart: "Dar notas",
    ratingQ: (cat) => `é um bom exemplo ${CAT.pt[cat][1]}?`,
    ratingLow: "péssimo", ratingHigh: "excelente", unknown: "Não conheço esta palavra",
    saving: "<p>Salvando suas respostas… não feche a página.</p>",
    debrief: (failed, email, pid) => `<h1 class="titre">Obrigado!</h1>
      ${failed ? `<p>Suas respostas não puderam ser enviadas (problema de conexão). Escreva para ${email} com o código ${pid}.</p>` : "<p>Suas respostas estão salvas. Pode fechar a página.</p>"}
      <p>O que medimos: reconhecemos mais rápido que um pardal é um pássaro do que um avestruz, porque o pardal está mais perto
      da ideia que temos de um pássaro (Rosch, 1975). Também fazemos as mesmas perguntas a inteligências artificiais,
      para ver se elas “pensam” as categorias como nós.</p>
      <p class="discret">Seu código anônimo: ${pid}. Pode compartilhar o link à vontade.</p>`,
  },
};
const t = (k) => T[LANG][k];
const word = (s) => ({ fr: s.item, en: s.item_en, pt: s.item_pt })[LANG];
const keyReminder = () => IS_MOBILE ? "" :
  `<div class="rappel"><span><span class="touche">N</span>${t("noKey")}</span><span><span class="touche">Y</span>${t("yesKey")}</span></div>`;

// ---------- Langue ----------
const languageChoice = {
  type: jsPsychHtmlButtonResponse,
  stimulus: '<h1 class="titre">Un moineau est-il <span class="cat-encre">un oiseau</span> ?</h1>',
  choices: ["Français", "English", "Português"],
  data: { phase: "language" },
  on_finish: (d) => { LANG = ["fr", "en", "pt"][d.response]; jsPsych.data.addProperties({ lang: LANG }); document.documentElement.lang = LANG; },
};

// ---------- Écran trop petit ----------
const tooSmall = {
  timeline: [{ type: jsPsychHtmlButtonResponse, choices: [], stimulus: () => `<p>${T.fr.tooSmall}</p><p lang="en">${T.en.tooSmall}</p>` }],
  conditional_function: () => window.innerWidth < 320,
};

// ---------- Consentement + version ----------
const consent = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => t("consent")(CONTACT_EMAIL),
  choices: () => [t("accept")],
  data: { phase: "consent" },
};

const versionChoice = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => `<h1 class="titre">${t("versionTitle")}</h1>`,
  // La version complète en premier et mise en avant ; la courte reste disponible, plus discrète.
  choices: () => [t("versionFull"), t("versionShort")],
  css_classes: ["choix"],
  data: { phase: "version" },
  on_finish: (d) => {
    VERSION = d.response === 0 ? "longue" : "courte";
    jsPsych.data.addProperties({ version: VERSION });
    const n = STIMULI.filter((s) => VERSION === "longue" || s.short);
    TOTAL = n.length + n.filter((s) => Number(s.is_member) === 1).length;
  },
};

// ---------- Profil + TIPI ----------
// Les réponses sont enregistrées sous une forme canonique (libellés français), quelle que soit la langue.
const PROFILE_KEYS = ["age", "langue", "pays", "domaine"];
const profile = {
  type: jsPsychSurveyMultiChoice,
  preamble: () => t("profileTitle"),
  questions: () => t("profileQ").map(([prompt, options], i) => ({ name: PROFILE_KEYS[i], prompt, options, required: true })),
  button_label: () => t("next"),
  data: { phase: "profile" },
  on_finish: (d) => {
    const canon = {};
    T[LANG].profileQ.forEach(([, options], i) => {
      const k = PROFILE_KEYS[i];
      canon[k] = T.fr.profileQ[i][1][options.indexOf(d.response[k])];
    });
    d.response = canon;
  },
};

const tipi = {
  type: jsPsychSurveyLikert,
  preamble: () => t("tipiTitle"),
  questions: () => t("tipi").map((p, i) => ({ prompt: p, labels: ["1", "2", "3", "4", "5", "6", "7"], name: `tipi_${i + 1}`, required: true })),
  button_label: () => t("next"),
  data: { phase: "tipi" },
};

// ---------- Essai de vérification ----------
function verificationTrial(stim, phase) {
  const common = {
    stimulus: () => `<div class="mot">${word(stim)}</div><div class="question">${t("question")(stim.category)}</div>${keyReminder()}`,
    trial_duration: DEADLINE_MS,
    css_classes: IS_MOBILE ? ["uni", "mobile-resp"] : ["uni"],
    data: { phase, item_id: stim.item_id, category: stim.category, cat_type: stim.cat_type, item: stim.item,
            is_member: Number(stim.is_member), foil_type: stim.foil_type },
  };
  const response = IS_MOBILE
    ? { type: jsPsychHtmlButtonResponse, choices: () => [t("no"), t("yes")],
        on_finish: (d) => scoreTrial(d, stim, d.response === null ? null : (d.response === 1 ? "oui" : "non")), ...common }
    : { type: jsPsychHtmlKeyboardResponse, choices: [KEY_YES, KEY_NO],
        on_finish: (d) => scoreTrial(d, stim, d.response === null ? null : (d.response === KEY_YES ? "oui" : "non")), ...common };
  return [
    { type: jsPsychHtmlKeyboardResponse, stimulus: () => '<div class="fixation">+</div>' + keyReminder(), choices: "NO_KEYS",
      trial_duration: FIXATION_MS, css_classes: ["uni"], data: { phase: "fixation" } },
    response,
  ];
}

function scoreTrial(d, stim, answer) {
  d.item_shown = word(stim);
  d.answer = answer;
  d.timeout = answer === null;
  d.correct = answer === null ? false : (answer === "oui") === (d.is_member === 1);
  if (d.phase === "main") tick();
}

const tooSlow = {
  timeline: [{ type: jsPsychHtmlKeyboardResponse, stimulus: () => `<p class="retour lent">${t("slow")}</p>`, choices: "NO_KEYS",
    trial_duration: 700, css_classes: ["uni"], data: { phase: "feedback" } }],
  conditional_function: () => jsPsych.data.get().last(1).values()[0].timeout === true,
};

const practiceFeedback = {
  type: jsPsychHtmlKeyboardResponse, choices: "NO_KEYS", trial_duration: 800, css_classes: ["uni"], data: { phase: "feedback" },
  stimulus: () => {
    const last = jsPsych.data.get().last(1).values()[0];
    if (last.timeout) return `<p class="retour lent">${t("slow")}</p>`;
    return last.correct ? `<p class="retour ok">${t("correct")}</p>` : `<p class="retour err">${t("error")}</p>`;
  },
};

const verifInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => `
    <h1 class="titre">${t("instrTitle")}</h1>
    <div class="exemple"><div class="mot">${t("instrExample")}</div><div class="question">${t("question")("oiseau")}</div></div>
    <p>${t("instrBody")}</p>
    ${t("help")}
    <p class="discret">${t("instrPractice")}</p>`,
  choices: () => [t("startPractice")],
  data: { phase: "instructions" },
};

const PRACTICE = [
  ["voiture", "car", "carro", 1], ["bateau", "boat", "barco", 1], ["trottinette", "scooter", "patinete", 1],
  ["fourchette", "fork", "garfo", 0], ["lion", "lion", "leão", 0], ["avion", "plane", "avião", 1],
].map(([item, item_en, item_pt, m], k) => ({ item_id: `pra_${k}`, category: "véhicule", cat_type: "entrainement", item, item_en, item_pt, is_member: m, foil_type: m ? "" : "entrainement" }));

const practiceLoop = {
  timeline: [
    { timeline: PRACTICE.flatMap((s) => [...verificationTrial(s, "practice"), practiceFeedback]) },
    { type: jsPsychHtmlButtonResponse, stimulus: () => t("practiceEnd"),
      choices: () => [t("redo"), t("start")], data: { phase: "practice_end" } },
  ],
  loop_function: (data) => data.values().slice(-1)[0].response === 0,
};

function mainBlocks(version) {
  const stims = STIMULI.filter((s) => version === "longue" || s.short);
  const shuffled = jsPsych.randomization.shuffle(stims);
  const per = BLOCK_SIZE[version];
  const nBlocks = Math.ceil(shuffled.length / per);
  const timeline = [];
  for (let b = 0; b < nBlocks; b++) {
    if (b > 0) timeline.push(saveNode(`bloc${b}`),
      { type: jsPsychHtmlButtonResponse, stimulus: () => t("pause")(b, nBlocks), choices: () => [t("resume")], data: { phase: "pause" } });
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
  stimulus: () => t("ratingInstr"),
  choices: () => [t("ratingStart")],
  data: { phase: "instructions" },
};

function ratingTrial(s) {
  return {
    type: jsPsychHtmlButtonResponse,
    css_classes: ["uni", "echelle"],
    // Bornes au-dessus de l'échelle : le lien « je ne connais pas » se place ainsi seul, en dessous.
    stimulus: () => `<div class="mot">${word(s)}</div><div class="question">${t("ratingQ")(s.category)}</div>
      <div class="bornes"><span>${t("ratingLow")}</span><span>${t("ratingHigh")}</span></div>`,
    choices: () => ["1", "2", "3", "4", "5", "6", "7", t("unknown")],
    data: { phase: "rating", item_id: s.item_id, category: s.category, cat_type: s.cat_type, item: s.item },
    // Choix 7 = « je ne connais pas ce mot » : pas de note, et l'item sort de l'analyse des TR de cette personne.
    on_finish: (d) => { d.item_shown = word(s); d.unknown = d.response === 7; d.rating = d.unknown ? null : d.response + 1; tick(); },
  };
}
const ratingsFor = (version) => jsPsych.randomization.shuffle(
  STIMULI.filter((s) => Number(s.is_member) === 1 && (version === "longue" || s.short))).map(ratingTrial);
const ratingPhase = { timeline: [byVersion("courte", ratingsFor("courte")), byVersion("longue", ratingsFor("longue"))] };

// ---------- Sauvegarde + fin ----------

const debrief = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => {
    const failed = jsPsych.data.get().filter({ phase: "save" }).values().some((d) => !(d.value && d.value.success));
    return t("debrief")(failed, CONTACT_EMAIL, PARTICIPANT);
  },
  choices: [],
  data: { phase: "debrief" },
  on_load: () => { if (SESSION_TYPE === "test") console.log(jsPsych.data.get().csv()); },
};

jsPsych.run([tooSmall, languageChoice, consent, versionChoice, profile, tipi, verifInstructions, practiceLoop,
  mainPhase, saveNode("essais"), ratingInstructions, ratingPhase, saveNode("final"), debrief]);
