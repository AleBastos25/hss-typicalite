## 5. Discussion

*(À compléter après la collecte.)*

## 6. Limites

- **Échantillon** petit et homogène (étudiants), recruté par convenance ; une absence d'effet significatif n'est pas une preuve d'absence d'effet.
- **Passation en ligne** : appareils et conditions variables ; les TR au toucher sont plus lents et plus bruités. L'analyse principale est intra-participant (pente par personne), ce qui neutralise les différences de niveau entre appareils.
- **Typicalité et fréquence** sont corrélées : un item typique est souvent plus fréquent. H2 contrôle la fréquence, mais deux items (*tartiflette*, *influenceur*) n'ont pas de fréquence Lexique.
- **Stimuli** choisis à la main faute de temps pour exploiter les normes françaises publiées (Bueno & Megherbi, 2009 ; Léger et al., 2008).
- **LLM** : les notes dépendent du modèle, de la formulation (cf. variante B) et de la température ; les personas restent des descriptions courtes, bien plus pauvres que les entretiens de Park et al. (2024). Les exemples classiques de typicalité figurent probablement dans les données d'entraînement.

## 7. Reproduire

```bash
git clone https://github.com/AleBastos25/hss-typicalite && cd hss-typicalite
uv sync                                          # dépendances (pyproject.toml / uv.lock)
uv run python stimuli/build_stimuli.py           # stimuli + fréquences Lexique
uv run python analysis/build_report.py           # ré-exécute ce rapport sur les données archivées
# Optionnel (clé OpenRouter dans .env) : refaire passer les agents
uv run python agents/run_agents.py run --who generiques --k 5
```

L'expérience se lance localement avec `python -m http.server -d docs` puis http://localhost:8000/experiment/?mode=test
(le mode `test` n'envoie aucune donnée).

## Références

- Argyle, L. P. et al. (2023). Out of one, many: Using language models to simulate human samples. *Political Analysis*, 31(3).
- Gosling, S. D., Rentfrow, P. J., & Swann, W. B. (2003). A very brief measure of the Big-Five personality domains. *J. Research in Personality*, 37.
- Gruenenfelder, T. M. (2020). Typicality effects in categorization… *Frontiers in Psychology*, 11:98.
- Maier, B. F. et al. (2025). LLMs reproduce human purchase intent via semantic similarity elicitation of Likert ratings. arXiv:2510.08338.
- New, B., Pallier, C. et al. (2004). Lexique 2 : a new French lexical database. *Behavior Research Methods*, 36(3).
- Park, J. S. et al. (2024). Generative agent simulations of 1,000 people. arXiv:2411.10109.
- Rips, L. J., Shoben, E. J., & Smith, E. E. (1973). Semantic distance and the verification of semantic relations. *JVLVB*, 12, 1–20.
- Rosch, E. (1975). Cognitive representations of semantic categories. *JEP: General*, 104(3), 192–233.
