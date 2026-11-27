"""Construit la liste finale des stimuli à partir de items_source.csv.

- ajoute la fréquence lexicale (Lexique 3.83, freqfilms2, par million) et la longueur ;
- marque les items de la version courte (sous-ensemble emboîté de la version longue) ;
- écrit stimuli/stimuli.csv et docs/experiment/stimuli.js (utilisé par l'expérience).

Usage : uv run python stimuli/build_stimuli.py
Lexique est téléchargé automatiquement s'il manque (http://www.lexique.org).
"""

import json
import math
import urllib.request
from pathlib import Path

import pandas as pd

HERE = Path(__file__).parent
ROOT = HERE.parent
LEXIQUE = HERE / "Lexique383.tsv"
LEXIQUE_URL = "http://www.lexique.org/databases/Lexique383/Lexique383.tsv"

# Version courte : 5 membres par catégorie, choisis pour couvrir le gradient a priori
SHORT_MEMBER_RANKS = {1, 4, 7, 10, 12}
# Leurres de la version courte : 5 par catégorie, en alternant 3/2 liés-non liés
# pour avoir 15 leurres liés et 15 non liés au total.
SHORT_FOILS = {
    0: {"liee": [0, 2, 4], "non_liee": [0, 2]},
    1: {"liee": [0, 2], "non_liee": [0, 2, 4]},
}


def load_lexique() -> pd.DataFrame:
    if not LEXIQUE.exists():
        print("Téléchargement de Lexique 3.83…")
        urllib.request.urlretrieve(LEXIQUE_URL, LEXIQUE)
    lex = pd.read_csv(LEXIQUE, sep="\t", usecols=["ortho", "cgram", "freqfilms2", "freqlivres"])
    lex = lex[lex["cgram"] == "NOM"]
    # Plusieurs lignes possibles par forme (homographes) : on somme.
    return lex.groupby("ortho")[["freqfilms2", "freqlivres"]].sum()


def main() -> None:
    items = pd.read_csv(HERE / "items_source.csv")
    lex = load_lexique()

    items["freq_films"] = items["item"].map(lex["freqfilms2"])
    items["log_freq"] = items["freq_films"].apply(lambda f: math.log10(f + 1) if pd.notna(f) else None)
    items["n_lettres"] = items["item"].str.replace("-", "").str.len()

    items["short"] = False
    for i, (cat, g) in enumerate(items.groupby("category", sort=False)):
        members = g[g.is_member == 1]
        items.loc[members[members.prior_rank.isin(SHORT_MEMBER_RANKS)].index, "short"] = True
        for foil_type, idxs in SHORT_FOILS[i % 2].items():
            foils = g[g.foil_type == foil_type]
            items.loc[foils.iloc[idxs].index, "short"] = True

    items.insert(0, "item_id", [f"{c[:3]}_{k:02d}" for c, k in zip(items.category, items.groupby("category").cumcount())])
    items.to_csv(HERE / "stimuli.csv", index=False)

    missing = items[items.freq_films.isna()].item.tolist()
    print(f"{len(items)} items ({items.short.sum()} dans la version courte)")
    print("Sans fréquence Lexique :", missing or "aucun")

    js_items = items[["item_id", "category", "cat_type", "item", "item_en", "item_pt", "is_member", "foil_type", "short"]].fillna("")
    out = ROOT / "docs" / "experiment" / "stimuli.js"
    out.write_text(
        "// Généré par stimuli/build_stimuli.py — ne pas modifier à la main.\n"
        f"const STIMULI = {json.dumps(js_items.to_dict(orient='records'), ensure_ascii=False, indent=1)};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
