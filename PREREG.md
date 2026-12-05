# Pré-enregistrement

Les données de pilote (`?mode=pilot`) et de test (`?mode=test`) ne sont jamais analysées avec les données réelles.

## Question

Les membres typiques d'une catégorie sont-ils vérifiés plus vite que les membres atypiques (Rosch, 1975 ; Rips, Shoben & Smith, 1973) ?
Des agents LLM dotés de personas reproduisent-ils les jugements de typicalité humains, et ces jugements prédisent-ils les temps de réponse humains ?

## Hypothèses

- **H1 (principale, humains).** Pour les essais « oui » corrects, le temps de vérification diminue quand la typicalité augmente.
- **H2.** La typicalité moyenne donnée par les LLM prédit le TR moyen humain par item, au-delà de la fréquence lexicale (Lexique 3.83) et de la longueur.
- **H3.** La dispersion des notes entre personas est plus grande pour les catégories culturelles (sport, plat, métier) que pour les naturelles (oiseau, fruit, meuble) ; on examine la même chose chez les humains.
- **H4.** La variance entre agents (jumeaux) est plus faible que la variance entre humains (« aplatissement »).
- **H5 (exploratoire).** Le jumeau *i* prédit mieux les notes du participant *i* que celles des autres participants.

## Mesures

- TR (ms) des essais de vérification, réponse oui/non, exactitude.
- Notes de typicalité 1–7 (membres seulement).
- Typicalité d'un item pour le participant *p* = moyenne des notes **des autres participants** (*leave-one-out*). Analyse secondaire : la note du participant lui-même.

## Exclusions

- Essais : réponses fausses, TR < 200 ms, absence de réponse dans le délai de 2,5 s.
- Participants : exactitude < 80 % sur les essais principaux, ou plus de 20 % d'essais sans réponse.
- Les essais d'entraînement ne sont pas analysés.

## Analyses

- **H1.** Pour chaque participant, pente de la régression `log(TR) ~ typicalité` sur ses essais « oui » corrects ; test *t* de Student (unilatéral, pente < 0) sur les pentes des participants ; taille d'effet *d* et IC 95 %. Complément : modèle mixte `log(TR) ~ typicalité + type_catégorie + (1 | participant)`.
- **H2.** Régression par item `TR_moyen ~ log_freq + n_lettres + typ_LLM`, comparée au même modèle avec `typ_humaine` ; corrélations de Pearson avec IC.
- **H3.** Écart-type des notes par item (entre personas ; entre humains), comparé entre catégories naturelles et culturelles (test de Welch sur les items).
- **H4.** Écart-type entre sujets par item : jumeaux vs humains (test de Wilcoxon apparié sur les items).
- **H5.** Matrice des corrélations jumeau *i* × humain *j* ; statistique = moyenne de la diagonale − moyenne hors diagonale ; test par permutation (10 000).

## Agents

Modèles via OpenRouter : `anthropic/claude-sonnet-5.5`, `anthropic/claude-haiku-5.5`, `mistralai/mistral-large-2512` (voir amendement 4) ; température 1 ; *k* = 5 échantillons par persona × catégorie ; 30 personas génériques (population francophone adulte) + 1 jumeau par participant (profil + TIPI uniquement, jamais ses réponses). Même consigne et même échelle que les humains. Deux formulations de consigne testées sur le pilote et rapportées.

## Arrêt de la collecte

Collecte arrêtée le **lundi 7 décembre 2026 à 9 h** (contrainte de calendrier du cours). Si moins de 10 participants valides, l'analyse est faite et présentée comme préliminaire ; la collecte peut rester ouverte et l'analyse sera mise à jour, en le signalant.

## Écarts au plan

Tout écart sera listé ici et dans le rapport.

### Amendement 1 (6 décembre 2026, avant toute collecte réelle)

Beaucoup de volontaires sont des élèves internationaux de l'X, non francophones natifs. Changements :

- **Choix de la langue** au début : français ou anglais. Les items anglais sont des **traductions des mêmes concepts**
  (`item_en` dans `stimuli/stimuli.csv`), avec le même identifiant d'item.
- **Vocabulaire français simplifié** : mots rares remplacés par des mots courants, en gardant le gradient typique → atypique.
- **Analyse** : la typicalité *leave-one-out* est calculée **par concept**, toutes langues confondues. La langue de
  passation est rapportée et les pentes H1 sont décrites par langue (descriptif, petits groupes). La fréquence
  lexicale (Lexique, français) n'est utilisée comme covariable qu'au niveau des concepts (H2).
- **Agents** : les personas génériques répondent en français ; chaque jumeau répond dans la langue de passation de
  son participant.

### Amendement 2 (6 décembre 2026, avant toute collecte réelle)

Après un essai par l'auteur :

- **Délai de réponse porté à 4 s** (2,5 s produisait trop d'absences de réponse, surtout en langue seconde et sur téléphone). Le critère d'exclusion (> 20 % sans réponse) est inchangé.
- **Pauses** tous les 36 essais (version complète) ou 30 (version courte), avec **sauvegarde** cumulative à chaque pause ; l'analyse retient, pour chaque participant, la sauvegarde la plus complète.
- **« Je ne connais pas ce mot »** ajouté à l'échelle de typicalité : l'item est retiré des notes **et** des TR de cette personne. Le nombre de mots inconnus est rapporté par langue.
- **H6 (exploratoire).** Les LLM font la même tâche de vérification, sans persona : P(« oui ») de `mistral-large-4-0` (logprobs, température 0) et nombre de jetons de raisonnement de `claude-haiku-5.5` (3 échantillons). Corrélation de Spearman avec le TR humain moyen par item (membres).
- Note : `claude-*-5.5` via OpenRouter n'accepte pas le paramètre `temperature` ; ces modèles utilisent l'échantillonnage par défaut.

### Amendement 3 (6 décembre 2026, avant toute collecte réelle)

- Troisième langue de passation : **portugais** (`item_pt`, mêmes concepts). Les jumeaux répondent dans la langue de leur participant.
- Leurre *bougie* remplacé par *brique* dans les trois langues (en portugais *vela* désigne aussi la voile, membre de la catégorie sport).
- Stockage des données : script Google Apps Script vers un dossier Drive privé (DataPipe/OSF indisponible).

### Amendement 4 (6 décembre 2026, pilote des agents, avant toute donnée réelle)

- `mistral-large-4-0` raisonne obligatoirement (impossible à désactiver) et consommait toute la réponse : remplacé par **`mistral-large-2512`** (sans raisonnement) pour les notes.
- H6 : les logprobs exigent un modèle **sans raisonnement** → **`mistral-small-3.2-24b-instruct`** (température 0), routé vers un fournisseur qui renvoie les logprobs.
- Les données du pilote des agents sont conservées à part (`data/agents/raw/pilote_*`) et ne sont pas analysées.

### Amendement 5 (6 décembre 2026, avant toute donnée réelle) — inclusion et pondération

- **Inclusion** : un participant entre dans l'analyse s'il a terminé au moins un bloc d'essais chronométrés (≥ 30 essais principaux), même s'il a abandonné ensuite, et s'il passe les critères d'exclusion.
- **Analyse principale (inchangée)** : une pente par participant, **poids égal**, test *t* — la question porte sur l'effet chez les personnes.
- **Analyses de sensibilité** : (1) modèle mixte sur tous les essais (pondère de fait par le nombre d'essais) ; (2) test *t* pondéré par le nombre d'essais « oui » corrects de chaque participant. Si les trois analyses divergent, la divergence est rapportée et discutée.

### Amendement 6 (7 décembre 2026, **après** la collecte — écarts constatés sur les données)

Écrit après avoir vu les données ; ces choix sont donc rapportés comme des écarts, avec l'analyse d'origine en sensibilité.

- **Doublon.** Les sessions P-QOSE, P-O6AM et P-3102 viennent très probablement de la même personne (profil et TIPI
  identiques, même téléphone, sessions consécutives). Les participants devant être indépendants, seule la **première
  session** (P-QOSE) est gardée. L'analyse avec les sessions telles que collectées est rapportée en sensibilité.
  La résolution d'écran est retirée des données publiées et n'est plus enregistrée.
- **Arrêt de la collecte.** Les données ont été figées le 7 décembre 2026 à 0 h 17 (et non à 9 h) pour tenir l'échéance.
  La page reste ouverte ; les sessions postérieures ne sont pas analysées.
- **H2** est rapportée en deux parties : **H2a**, l'hypothèse ci-dessus (coefficient de la typicalité LLM au-delà de la
  fréquence et de la longueur, test unilatéral comme pour H1) ; **H2b**, la comparaison avec la typicalité humaine.
- Rappel : le délai de réponse est de 4 s (amendement 2), et non 2,5 s comme écrit dans « Exclusions ».
