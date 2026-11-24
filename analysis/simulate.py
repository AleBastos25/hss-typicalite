"""Données SIMULÉES pour développer et tester l'analyse. Écrit uniquement dans data/test/ (ignoré par Git).
Ne jamais mélanger avec data/human/.   Usage : uv run python analysis/simulate.py
"""

import json
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "test"
stim = pd.read_csv(ROOT / "stimuli" / "stimuli.csv")
rng = np.random.default_rng(1)

# typicalité « vraie » 1–7 décroissante avec le rang a priori
true_typ = {r.item_id: 7 - 5 * (r.prior_rank - 1) / 11 for r in stim[stim.is_member == 1].itertuples()}

OUT.mkdir(parents=True, exist_ok=True)
for f in OUT.glob("*.csv"):
    f.unlink()
for p in range(14):
    pid, version = f"P-SIM{p:02d}", ("longue" if p % 3 else "courte")
    device = "mobile" if p % 2 else "ordinateur"
    base = rng.normal(6.5, 0.15) + (0.15 if device == "mobile" else 0)
    slope = rng.normal(-0.04, 0.02)
    rows = [{"phase": "profile", "response": json.dumps({"age": "21–23 ans", "langue": "Français", "pays": "France", "domaine": "Physique"})},
            {"phase": "tipi", "response": json.dumps({f"tipi_{k}": int(rng.integers(0, 7)) for k in range(1, 11)})}]
    s = stim if version == "longue" else stim[stim.short]
    for r in s.sample(frac=1, random_state=p).itertuples():
        typ = true_typ.get(r.item_id, 4)
        mu = base + (slope * (typ - 4) if r.is_member else 0.05)
        rt = float(np.exp(rng.normal(mu, 0.18)))
        correct = rng.random() > (0.03 + 0.04 * (7 - typ) / 6 if r.is_member else 0.05)
        timeout = rt > 2500
        ans = None if timeout else ("oui" if (r.is_member == 1) == correct else "non")
        rows.append({"phase": "main", "rt": None if timeout else round(rt), "item_id": r.item_id, "category": r.category,
                     "cat_type": r.cat_type, "item": r.item, "is_member": r.is_member, "foil_type": r.foil_type,
                     "answer": ans, "timeout": timeout, "correct": (not timeout) and correct})
    for r in s[s.is_member == 1].itertuples():
        sd = 0.8 if r.cat_type == "naturelle" else 1.3
        rows.append({"phase": "rating", "item_id": r.item_id, "item": r.item, "category": r.category, "cat_type": r.cat_type,
                     "rating": int(np.clip(round(rng.normal(true_typ[r.item_id], sd)), 1, 7))})
    df = pd.DataFrame(rows).assign(participant=pid, version=version, device=device, session_type="real", lang="en" if p % 4 == 0 else "fr")
    df.to_csv(OUT / f"{pid}.csv", index=False)

# agents simulés
recs = []
mem = stim[stim.is_member == 1]
for model in ["claude-sonnet-5.5", "claude-haiku-5.5", "mistral-large-4-0"]:
    for who in [f"G{i:02d}" for i in range(1, 31)] + [f"J-P-SIM{p:02d}" for p in range(14)]:
        for cat, g in mem.groupby("category"):
            for k in range(3):
                sd = 0.4 if cat in ("oiseau", "fruit", "meuble") else 0.8
                rat = {it: int(np.clip(round(rng.normal(true_typ[i], sd)), 1, 7)) for it, i in zip(g.item, g.item_id)}
                recs.append({"model": "x/" + model, "persona_id": who, "category": cat, "sample": k, "ratings": rat})
for name in ("generiques_A.jsonl", "jumeaux_A.jsonl"):  # mêmes noms que data/agents/raw/
    (OUT / name).write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in recs), encoding="utf-8")
print("données simulées écrites dans", OUT)
