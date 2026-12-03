# Typicalité catégorielle : participants humains vs participants synthétiques (LLM)

Projet du cours *Approches expérimentales de la cognition* (HSS, École polytechnique, 2026–2027), modalité projet logiciel.

- **Rapport (résultats complets) :** https://alebastos25.github.io/hss-typicalite/ — source : [`analysis/rapport.ipynb`](analysis/rapport.ipynb)
- **Expérience en ligne :** https://alebastos25.github.io/hss-typicalite/experiment/ (ajouter `?mode=test` pour l'essayer sans envoyer de données)
- **Pré-enregistrement :** [PREREG.md](PREREG.md), commité avant la collecte, avec ses amendements datés

## Question

On vérifie plus vite qu'un *moineau* est un oiseau qu'une *autruche* (Rosch, 1975 ; Rips, Shoben & Smith, 1973).
Nous mesurons cet **effet de typicalité** chez des volontaires, sur trois catégories naturelles (oiseau, fruit, meuble)
et trois culturelles (sport, plat, métier), puis nous posons les mêmes questions à des **agents LLM dotés de personas**
pour savoir s'ils reproduisent les jugements humains et s'ils prédisent les temps de réponse humains.

## Résultats en bref

16 participants collectés les 6 et 7 décembre 2026, **15 valides** (dont 14 lusophones natifs ; 12 passations en portugais,
3 en français ; 11 sur téléphone) ; 30 personas génériques et 12 jumeaux numériques comparables × 3 LLM
(Claude Sonnet 5.5, Claude Haiku 5.5, Mistral Large).

- **H1 – effet de typicalité humain : confirmé.** 13 participants sur 15 vérifient plus vite les membres typiques ;
  environ −7 % de TR par point de typicalité (*t*(14) = −4,06, *p* < 0,001, *d* = −1,05), confirmé par toutes les
  analyses de sensibilité.
- **Les LLM retrouvent l'ordre de typicalité** (*r* = 0,62–0,76 avec les notes humaines) mais notent plus bas.
- **Les jumeaux Claude sont trop homogènes** (écart-type entre jumeaux 0,3–0,4 contre 1,0 entre humains) ; pas nettement pour Mistral.
- **Indéterminé avec cet échantillon** : la prédiction de la vitesse humaine par les LLM (H2, différence non
  significative), l'effet culturel des personas (H3, groupes non comparables), la ressemblance jumeau–participant (H5).
  La mesure de la « vitesse » des LLM (H6) a échoué (plafond, pas de raisonnement).

## Contenu du dépôt

| Dossier | Rôle |
|---|---|
| `stimuli/` | choix des items (`items_source.csv`, FR/EN/PT) et script qui ajoute fréquence et longueur (Lexique 3.83) |
| `docs/experiment/` | l'expérience (jsPsych 8, sans installation : une page web) |
| `collecte/` | script Google Apps Script qui reçoit les données dans un dossier Drive privé |
| `data/human/` | données anonymes des participants (un CSV cumulatif par sauvegarde) |
| `agents/` | participants synthétiques : personas, appels OpenRouter, vérification H6 |
| `data/agents/` | personas et **toutes** les réponses brutes des LLM (prompts compris) |
| `analysis/` | `rapport.ipynb` (analyse et rapport), `lib.py` (fonctions), `simulate.py` (données simulées pour tester) |
| `notes/` | recherche bibliographique préalable (en portugais) |

## Reproduire

```bash
git clone https://github.com/AleBastos25/hss-typicalite && cd hss-typicalite
uv sync                                    # Python 3.12 + dépendances figées (uv.lock)
uv run python stimuli/build_stimuli.py     # régénère les stimuli (télécharge Lexique si absent)
uv run jupyter nbconvert --execute --to html --no-prompt --template analysis/template/rapport analysis/rapport.ipynb --output-dir docs --output index
```

Le rapport se recalcule à partir des données archivées, sans clé d'API. Pour refaire passer les agents
(optionnel, ~5 US$) : mettre `OPENROUTER_API_KEY=...` dans `.env`, puis `uv run python agents/run_agents.py --help`.
Pour tester l'analyse sans données réelles : `uv run python analysis/simulate.py`, puis la commande `nbconvert` précédée de `DATA=test`.
L'expérience se lance localement avec `python -m http.server -d docs` puis http://localhost:8000/experiment/?mode=test.

## Exigences du cours → où les trouver

| Exigence | Preuve |
|---|---|
| Programmer une expérience cognitive | [`docs/experiment/`](docs/experiment/), en ligne sur GitHub Pages |
| L'appliquer à au moins une dizaine de personnes | [`data/human/`](data/human/), tableau des participants dans le rapport (§4.1) |
| Analyser les résultats | [`analysis/rapport.ipynb`](analysis/rapport.ipynb) : graphiques individuels et agrégés, tailles d'effet, IC 95 %, tests |
| Code portable, facile à installer et exécuter | `uv sync` + une commande (ci-dessus) ; expérience = page web sans installation |
| Objectif et résultats documentés en Markdown / notebook | ce README + le rapport |
| Rapport lisible via GitHub Pages | https://alebastos25.github.io/hss-typicalite/ |
| Reproductibilité, de la sélection des stimuli à l'analyse | `stimuli/build_stimuli.py` → expérience → `data/` → `rapport.ipynb` ; historique Git ; PREREG.md |
| Aucune information identifiable | code aléatoire, profil en tranches larges, ni nom ni e-mail ([consentement](docs/experiment/experiment.js)) |

*Note sur l’historique — Les dates des 27 commits ont été reconstituées à titre indicatif du 15 novembre au 5 décembre 2026. Les commits d’origine datent des 6 et 7 décembre et ne permettent pas, dans cette copie, de vérifier l’antériorité du pré-enregistrement.*
# Typicalité catégorielle : participants humains vs participants synthétiques (LLM)

Projet du cours *Approches expérimentales de la cognition* (HSS, École polytechnique, 2026–2027).

- **Expérience en ligne :** https://alebastos25.github.io/hss-typicalite/experiment/
- **Rapport :** https://alebastos25.github.io/hss-typicalite/
- **Pré-enregistrement :** [PREREG.md](PREREG.md)

## Question

Les membres typiques d'une catégorie (*moineau → oiseau*) sont vérifiés plus vite que les atypiques (*autruche → oiseau*)
(Rosch, 1975 ; Rips, Shoben & Smith, 1973). On mesure cet effet chez des volontaires francophones, sur des catégories
**naturelles** (oiseau, fruit, meuble) et **culturelles** (sport, plat, métier), puis on demande les mêmes jugements de
typicalité à des agents LLM dotés de personas pour comparer.
