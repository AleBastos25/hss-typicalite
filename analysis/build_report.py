"""Construit analysis/rapport.ipynb, l'exécute et l'exporte en HTML (docs/index.html, servi par GitHub Pages).

Usage :
  uv run python analysis/build_report.py            # données réelles : data/human + data/agents/raw
  uv run python analysis/build_report.py --sim      # données simulées (data/test), pour développement ; n'écrit PAS docs/
"""

import argparse
import subprocess
from pathlib import Path

import nbformat as nbf

ROOT = Path(__file__).resolve().parent.parent
md = nbf.v4.new_markdown_cell
code = nbf.v4.new_code_cell


def cells(sim: bool) -> list:
    human_dir = "data/test" if sim else "data/human"
    agents_a = "data/test/agents_sim.jsonl" if sim else "data/agents/raw/generiques_A.jsonl"
    agents_j = "data/test/agents_sim.jsonl" if sim else "data/agents/raw/jumeaux_A.jsonl"
    agents_b = "data/test/agents_sim.jsonl" if sim else "data/agents/raw/generiques_B.jsonl"
    return [
        md(("# ⚠️ DONNÉES SIMULÉES — rapport de développement\n\n" if sim else "") +
           "# Typicalité catégorielle : participants humains vs participants synthétiques (LLM)\n\n"
           "Projet du cours *Approches expérimentales de la cognition* (École polytechnique, 2026–2027). "
           "Code : [github.com/AleBastos25/hss-typicalite](https://github.com/AleBastos25/hss-typicalite) · "
           "[Pré-enregistrement](https://github.com/AleBastos25/hss-typicalite/blob/main/PREREG.md) · "
           "[Expérience](experiment/)"),
        md(open(ROOT / "analysis" / "texte_intro.md", encoding="utf-8").read()),
        code("import sys, numpy as np, pandas as pd, matplotlib.pyplot as plt, statsmodels.formula.api as smf\n"
             "from scipy import stats\nsys.path[:0] = ['.', 'analysis']\nfrom lib import *\n"
             "pd.set_option('display.precision', 3); plt.rcParams.update({'figure.dpi': 110, 'axes.spines.top': False, 'axes.spines.right': False})\n"
             f"H = load_humans(ROOT / '{human_dir}')\n"
             "trials, ratings, profiles = H['trials'], H['ratings'], H['profiles']"),
        md("## 4. Résultats\n\n### 4.1 Participants et exclusions\n\nCritères pré-enregistrés : exactitude < 80 % ou > 20 % d'essais sans réponse → participant exclu. "
           "Essais exclus de l'analyse des TR : erreurs, absence de réponse (> 2,5 s), TR < 200 ms."),
        code("per, kept = exclusions(trials)\nprint(f\"{len(per)} participants, {per.exclu.sum()} exclu(s) ; versions : {per.version.value_counts().to_dict()} ; appareils : {per.appareil.value_counts().to_dict()} ; langues : {per.langue.value_counts().to_dict()}\")\n"
             "per"),
        code("valid = per.index[~per.exclu]\nratings_v = ratings[ratings.participant.isin(valid)]\n"
             "typ = loo_typicality(ratings_v)\n"
             "kept = kept.merge(typ, on=['participant', 'item_id'], how='left')\nyes = kept[kept.is_member == 1]\n"
             "print(f'{len(kept)} essais corrects retenus, dont {len(yes)} essais « oui »')"),
        md("### 4.2 Description : temps et exactitude par condition\n\nMoyennes calculées **d'abord par participant**, puis entre participants (les essais ne sont pas des observations indépendantes)."),
        code("trials_v = trials[trials.participant.isin(valid)].copy()\n"
             "trials_v['condition'] = np.where(trials_v.is_member == 1, 'membre', 'leurre ' + trials_v.foil_type.astype(str))\n"
             "acc = trials_v.groupby(['participant', 'condition']).correct.mean().unstack()\n"
             "kept['condition'] = np.where(kept.is_member == 1, 'membre', 'leurre ' + kept.foil_type.astype(str))\n"
             "rtc = kept.groupby(['participant', 'condition']).rt.median().unstack()\n"
             "pd.DataFrame({'TR médian moyen (ms)': rtc.mean(), 'exactitude moyenne': acc.mean()})"),
        md("### 4.3 H1 — Effet de typicalité chez les humains\n\n"
           "Les membres sont répartis en trois classes de typicalité (tiers de la typicalité *leave-one-out*). "
           "Chaque ligne grise est un participant ; la ligne noire est la moyenne entre participants (± IC 95 %)."),
        code("yes = yes.copy(); yes['classe'] = pd.qcut(yes.typ_loo, 3, labels=['atypique', 'intermédiaire', 'typique'])\n"
             "m = yes.groupby(['participant', 'classe'], observed=True).rt.mean().unstack()\n"
             "fig, axes = plt.subplots(1, 2, figsize=(11, 4))\n"
             "for _, r in m.iterrows(): axes[0].plot(range(3), r.values, color='0.75', marker='o', ms=3)\n"
             "ci = np.array([mean_ci(m[c].dropna()) for c in m.columns])\n"
             "axes[0].errorbar(range(3), ci[:, 0], yerr=[ci[:, 0] - ci[:, 1], ci[:, 2] - ci[:, 0]], color='k', lw=2.5, marker='o', capsize=4)\n"
             "axes[0].set_xticks(range(3), m.columns); axes[0].set_ylabel('TR moyen (ms)'); axes[0].set_title('Vérification des membres')\n"
             "for ct, col in [('naturelle', 'tab:green'), ('culturelle', 'tab:purple')]:\n"
             "    mm = yes[yes.cat_type == ct].groupby(['participant', 'classe'], observed=True).rt.mean().unstack().mean()\n"
             "    axes[1].plot(range(3), mm.values, marker='o', color=col, label=f'catégories {ct}s')\n"
             "axes[1].set_xticks(range(3), m.columns); axes[1].legend(); axes[1].set_title('Par type de catégorie (moyenne des participants)')\n"
             "plt.tight_layout(); plt.show()"),
        md("**Test pré-enregistré.** Pour chaque participant : pente de `log(TR) ~ typicalité`. Puis test *t* (unilatéral, pente < 0) sur les pentes."),
        code("slopes = h1_slopes(yes)\nres_h1 = one_sample_test(slopes.pente)\n"
             "fig, ax = plt.subplots(figsize=(6, 2.6)); ax.axvline(0, color='k', lw=1)\n"
             "ax.scatter(slopes.pente, np.random.default_rng(0).uniform(-.2, .2, len(slopes)), color='tab:blue')\n"
             "ax.errorbar(res_h1['moyenne'], 0, xerr=[[res_h1['moyenne'] - res_h1['IC95_bas']], [res_h1['IC95_haut'] - res_h1['moyenne']]], color='k', marker='D', capsize=5)\n"
             "ax.set_yticks([]); ax.set_xlabel('pente de log(TR) par point de typicalité'); plt.tight_layout(); plt.show()\n"
             "print(f\"pente moyenne = {res_h1['moyenne']:.3f} (≈ {100*(np.exp(res_h1['moyenne'])-1):.1f} % de TR par point de typicalité)\")\n"
             "pd.Series(res_h1)"),
        md("Les pentes par langue de passation (descriptif : les groupes sont petits)."),
        code("slopes.merge(per[['langue']], left_on='participant', right_index=True).groupby('langue').pente.agg(['count', 'mean', 'std'])"),
        md("Complément : modèle mixte (ordonnée aléatoire par participant) et analyse secondaire avec la note du participant lui-même."),
        code("mm = smf.mixedlm('log_rt ~ typ_loo * cat_type', yes.dropna(subset=['typ_loo']), groups='participant').fit()\n"
             "print(mm.summary().tables[1])\n"
             "own = h1_slopes(yes.dropna(subset=['typ_propre']), 'typ_propre')\nprint('Pentes avec la note propre :'); pd.Series(one_sample_test(own.pente))"),
        md("### 4.4 Participants synthétiques : notes de typicalité des LLM\n\n"
           "Chaque persona × catégorie × échantillon est un appel indépendant (température 1). On moyenne d'abord sur les échantillons d'une persona, puis sur les personas."),
        code(f"A = load_agents(ROOT / '{agents_a}')\nA = A[A.persona_id.str.startswith('G')]\n"
             "print(A.groupby('model').persona_id.nunique().rename('personas').to_frame().join(A.groupby('model').size().rename('notes')))\n"
             "pers = A.groupby(['model', 'persona_id', 'item_id', 'cat_type']).rating.mean().reset_index()\n"
             "llm_item = pers.groupby(['model', 'item_id']).rating.mean().unstack(0)\n"
             "hum_item = ratings_v.groupby('item_id').rating.mean().rename('humains')\n"
             "items = STIM[STIM.is_member == 1].set_index('item_id')[['item', 'category', 'cat_type', 'log_freq', 'n_lettres']].join(hum_item).join(llm_item)\n"
             "items['TR_humain'] = yes.groupby('item_id').rt.mean()\nmodels = list(llm_item.columns)\n"
             "items[['humains'] + models].corr().round(2)"),
        code("fig, axes = plt.subplots(1, len(models), figsize=(4 * len(models), 3.8), sharey=True)\n"
             "for ax, mdl in zip(np.atleast_1d(axes), models):\n"
             "    for ct, col in [('naturelle', 'tab:green'), ('culturelle', 'tab:purple')]:\n"
             "        s = items[items.cat_type == ct]; ax.scatter(s[mdl], s.humains, color=col, s=14, label=ct)\n"
             "    r = items[[mdl, 'humains']].corr().iloc[0, 1]; ax.plot([1, 7], [1, 7], 'k:', lw=1)\n"
             "    ax.set_title(f'{mdl}  (r = {r:.2f})'); ax.set_xlabel('typicalité LLM (moyenne des personas)')\n"
             "np.atleast_1d(axes)[0].set_ylabel('typicalité humaine'); np.atleast_1d(axes)[0].legend(); plt.tight_layout(); plt.show()"),
        md("### 4.5 H2 — La typicalité des LLM prédit-elle le TR humain ?\n\nRégression par item (72 membres) : TR moyen humain ~ fréquence + longueur + typicalité. Les items sans fréquence Lexique sont exclus de ce modèle."),
        code("rows = []\nd = items.dropna(subset=['log_freq', 'TR_humain'])\n"
             "base = smf.ols('TR_humain ~ log_freq + n_lettres', d).fit()\n"
             "for pred in ['humains'] + models:\n"
             "    f = smf.ols(f'TR_humain ~ log_freq + n_lettres + Q(\"{pred}\")', d).fit()\n"
             "    r, p = stats.pearsonr(d[pred], d.TR_humain)\n"
             "    rows.append({'prédicteur': pred, 'r avec TR': r, 'p (r)': p, 'β typicalité (ms/point)': f.params.iloc[-1], 'p (β)': f.pvalues.iloc[-1], 'ΔR² vs fréq.+longueur': f.rsquared - base.rsquared})\n"
             "pd.DataFrame(rows).set_index('prédicteur')"),
        md("### 4.6 H3 — Les personas varient-elles davantage pour les catégories culturelles ?\n\nPour chaque item : écart-type des notes **entre personas** (LLM) et **entre participants** (humains)."),
        code("sd_llm = pers.groupby(['model', 'item_id', 'cat_type']).rating.std().reset_index()\n"
             "sd_hum = ratings_v.groupby(['item_id', 'cat_type']).rating.std().reset_index().assign(model='humains')\n"
             "sd_all = pd.concat([sd_llm, sd_hum])\n"
             "tab = sd_all.groupby(['model', 'cat_type']).rating.mean().unstack()\n"
             "tab['p (Welch, culturelle > naturelle)'] = [stats.ttest_ind(g[g.cat_type == 'culturelle'].rating, g[g.cat_type == 'naturelle'].rating, equal_var=False, alternative='greater').pvalue for _, g in sd_all.groupby('model')]\n"
             "tab"),
        md("### 4.7 H4 et H5 — Jumeaux numériques\n\nChaque participant a un jumeau construit **uniquement** à partir de son profil et de son TIPI. "
           "H4 : la variance entre jumeaux est-elle plus faible qu'entre humains ? H5 (exploratoire) : le jumeau *i* ressemble-t-il plus à son humain qu'aux autres ?"),
        code(f"J = load_agents(ROOT / '{agents_j}')\nJ = J[J.persona_id.str.startswith('J-')]\n"
             "if len(J) == 0:\n    print('Pas encore de données de jumeaux.')\nelse:\n"
             "    J['participant'] = J.persona_id.str[2:]\n"
             "    tw = J[J.participant.isin(valid)].groupby(['model', 'participant', 'item_id']).rating.mean().reset_index()\n"
             "    out = []\n"
             "    for mdl, g in tw.groupby('model'):\n"
             "        T = g.pivot(index='participant', columns='item_id', values='rating')\n"
             "        Hm = ratings_v.pivot(index='participant', columns='item_id', values='rating').reindex(index=T.index)\n"
             "        common = [c for c in T.columns if c in Hm.columns and Hm[c].notna().all()]\n"
             "        w = stats.wilcoxon(T[common].std(), Hm[common].std(), alternative='less')\n"
             "        perm = permutation_twins(Hm[common].values, T[common].values)\n"
             "        out.append({'modèle': mdl, 'N paires': len(T), 'items communs': len(common), 'ET moyen jumeaux': T[common].std().mean(),\n"
             "                    'ET moyen humains': Hm[common].std().mean(), 'p H4 (Wilcoxon)': w.pvalue,\n"
             "                    'r jumeau↔son humain': np.nanmean(np.diag(perm['C'])), 'r jumeau↔autres': np.nanmean(perm['C'][~np.eye(len(T), dtype=bool)]), 'p H5 (permutation)': perm['p']})\n"
             "    display(pd.DataFrame(out).set_index('modèle'))"),
        md("### 4.8 Sensibilité à la formulation de la consigne\n\nUne seconde formulation (variante B) a été passée à un sous-ensemble de personas : si les conclusions changent, elles sont fragiles."),
        code(f"B = load_agents(ROOT / '{agents_b}')\n"
             "if len(B) and not B.equals(A):\n"
             "    b_item = B.groupby(['model', 'persona_id', 'item_id']).rating.mean().groupby(['model', 'item_id']).mean().unstack(0)\n"
             "    print(pd.DataFrame({m: {'r(A, B)': b_item[m].corr(llm_item[m]), 'r(B, humains)': b_item[m].corr(hum_item)} for m in b_item.columns}).T)\n"
             "else:\n    print('Variante B non disponible.')"),
        md(open(ROOT / "analysis" / "texte_discussion.md", encoding="utf-8").read()),
    ]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--sim", action="store_true")
    a = ap.parse_args()
    nb = nbf.v4.new_notebook(cells=cells(a.sim))
    nb.metadata["kernelspec"] = {"name": "python3", "display_name": "Python 3", "language": "python"}
    name = "rapport_sim" if a.sim else "rapport"
    path = ROOT / "analysis" / f"{name}.ipynb"
    nbf.write(nb, path)
    subprocess.run(["jupyter", "nbconvert", "--to", "notebook", "--execute", "--inplace", str(path),
                    "--ExecutePreprocessor.timeout=600"], check=True, cwd=ROOT)
    out_dir = ROOT / ("data/test" if a.sim else "docs")
    subprocess.run(["jupyter", "nbconvert", "--to", "html", "--no-prompt", str(path), "--output-dir", str(out_dir),
                    "--output", "rapport_sim" if a.sim else "index"], check=True, cwd=ROOT)
    print("rapport écrit dans", out_dir)


if __name__ == "__main__":
    main()
