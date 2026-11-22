## 1. Question et référence

Une catégorie n'est pas un ensemble aux frontières nettes dont tous les membres se valent : certains membres sont
de « meilleurs exemples » que d'autres. Rosch (1975) a montré que les jugements de typicalité sont très consensuels,
et Rips, Shoben & Smith (1973) que l'on vérifie plus vite qu'un membre typique appartient à sa catégorie
(*un moineau est un oiseau*) qu'un membre atypique (*une autruche est un oiseau*).

Nous mesurons cet **effet de typicalité** chez des volontaires francophones, sur trois catégories **naturelles**
(oiseau, fruit, meuble) et trois catégories **culturelles** (sport, plat, métier), dont la structure devrait dépendre
davantage de l'expérience de chacun.

Extension : des travaux récents utilisent des LLM comme « participants synthétiques » dotés de personas, notamment en
études de marché (Maier et al., 2025 ; Park et al., 2024 ; Argyle et al., 2023). Nous posons exactement les mêmes
questions de typicalité à des agents LLM avec personas pour voir s'ils reproduisent les jugements et, surtout, s'ils
prédisent un comportement qu'ils ne produisent pas eux-mêmes : le **temps** de vérification humain.

## 2. Hypothèses (pré-enregistrées)

- **H1.** Le TR de vérification des membres diminue quand leur typicalité augmente.
- **H2.** La typicalité donnée par les LLM prédit le TR humain par item, au-delà de la fréquence et de la longueur du mot.
- **H3.** Les personas divergent davantage sur les catégories culturelles que naturelles (idem chez les humains ?).
- **H4.** Les jumeaux numériques varient moins entre eux que les humains (« aplatissement »).
- **H5** *(exploratoire)*. Le jumeau d'un participant prédit mieux ses notes que celles des autres.

## 3. Méthode

**Participants.** Volontaires (élèves de l'X et entourage), recrutés par messagerie, passation en ligne
sur ordinateur ou téléphone, **en français ou en anglais** au choix (beaucoup d'élèves de l'X ne sont pas francophones natifs).
Anonymat : code aléatoire, profil en tranches, aucun nom ni e-mail.

**Stimuli.** 6 catégories × 12 membres choisis pour couvrir le gradient typique → atypique avec un vocabulaire
courant, compréhensible par des non-natifs (`stimuli/items_source.csv`). Chaque item existe en français et en anglais
(même concept : *moineau* / *sparrow*) ; les items ambigus d'une langue à l'autre ont été évités (*pétanque* → *bowling*). Pour chaque catégorie, 12 leurres : 6 **liés** (catégorie voisine : *carotte → fruit*),
qui rendent la tâche plus sémantique et l'effet plus fort (Gruenenfelder, 2020), et 6 **non liés** (*marteau → oiseau*).
Fréquence (Lexique 3.83, `freqfilms2`) et longueur sont ajoutées par `stimuli/build_stimuli.py`.

**Procédure.** Consentement → choix de la version (**courte** ≈ 5 min : 5 membres + 5 leurres par catégorie, soit 60 essais ;
**longue** ≈ 10 min : 144 essais en 2 blocs) → profil (âge, langue, pays, domaine) + TIPI (10 items) → entraînement
(catégorie *véhicule*, avec feedback) → vérification : croix 500 ms, puis « MOINEAU — est-ce un **OISEAU** ? »,
réponse **Y/N** au clavier ou boutons OUI/NON sur téléphone, délai 2,5 s, ordre aléatoire → notes de typicalité 1–7
des membres. La version courte est un sous-ensemble de la longue. Code : `docs/experiment/`.

**Participants synthétiques.** Via OpenRouter : `claude-sonnet-5.5`, `claude-haiku-5.5`, `mistral-large-4-0`, température 1.
30 personas **génériques** (population francophone adulte variée : âge, pays, activité, TIPI cohérent) et un **jumeau**
par participant (profil + TIPI uniquement). Chaque appel (persona × catégorie × échantillon, *k* = 5) reçoit la même
consigne et la même échelle que les humains, items dans un ordre aléatoire ; tous les prompts et réponses brutes sont
archivés (`data/agents/raw/`). Code : `agents/run_agents.py`.

**Mesures et exclusions.** Voir [PREREG.md](https://github.com/AleBastos25/hss-typicalite/blob/main/PREREG.md).
La typicalité d'un item pour un participant est la moyenne des notes des **autres** participants (*leave-one-out*).
