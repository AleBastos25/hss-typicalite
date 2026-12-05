"""Fonctions d'analyse (chargement, exclusions, H1–H5). Utilisées par analysis/rapport.ipynb."""

import json
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats

ROOT = Path(__file__).resolve().parent.parent
STIM = pd.read_csv(ROOT / "stimuli" / "stimuli.csv")
NATURELLES = ["oiseau", "fruit", "meuble"]
CULTURELLES = ["sport", "plat", "métier"]
# Sessions refaites par une même personne (profil, TIPI et écran identiques, sessions consécutives) :
# on garde la première session de cette personne (amendement 6).
DOUBLONS = {"P-O6AM": "P-QOSE", "P-3102": "P-QOSE"}


# ------------------------------------------------------------------ humains
def load_humans(folder: Path) -> dict[str, pd.DataFrame]:
    """Lit tous les CSV jsPsych d'un dossier. Renvoie essais de vérification, notes et profils."""
    files = [pd.read_csv(f) for f in sorted(Path(folder).glob("*.csv"))]
    if not files:
        raise FileNotFoundError(f"aucun CSV dans {folder}")
    # Les sauvegardes sont cumulatives (une par pause, puis « essais », puis « final») :
    # on garde, pour chaque participant, le fichier le plus long.
    best = {}
    for f in files:
        pid = f.participant.iloc[0]
        if pid not in best or len(f) > len(best[pid]):
            best[pid] = f
    sessions = list(best.values())
    d = pd.concat(sessions, ignore_index=True)
    d = d[d.session_type == "real"] if "real" in set(d.session_type) else d
    trials = d[d.phase == "main"].copy()
    trials["rt"] = pd.to_numeric(trials.rt, errors="coerce")
    trials["correct"] = trials.correct.astype(str).str.lower() == "true"
    trials["timeout"] = trials.timeout.astype(str).str.lower() == "true"
    trials["is_member"] = trials.is_member.astype(int)
    if "lang" not in d:
        d["lang"] = "fr"
    if "unknown" not in d:
        d["unknown"] = False
    rated = d[d.phase == "rating"].copy()
    rated["unknown"] = rated.unknown.astype(str).str.lower() == "true"
    # Mots marqués « je ne connais pas » : retirés des notes ET des TR de cette personne.
    unknown = set(zip(rated.participant[rated.unknown], rated.item_id[rated.unknown]))
    trials = trials[[(p, i) not in unknown for p, i in zip(trials.participant, trials.item_id)]]
    ratings = rated[~rated.unknown][["participant", "lang", "version", "device", "item_id", "item", "category", "cat_type", "rating"]].copy()
    ratings["rating"] = pd.to_numeric(ratings.rating)
    prof = []
    for pid, g in d[d.phase.isin(["profile", "tipi"])].groupby("participant"):
        p = json.loads(g.loc[g.phase == "profile", "response"].iloc[0])
        t = json.loads(g.loc[g.phase == "tipi", "response"].iloc[0])
        prof.append({"participant": pid, "lang": g.lang.iloc[0], "version": g.version.iloc[0], "device": g.device.iloc[0], **p,
                     **{k: v + 1 for k, v in t.items()}})
    unk = rated.groupby(["participant", "lang"]).unknown.sum().rename("mots_inconnus").reset_index()
    return {"trials": trials, "ratings": ratings, "profiles": pd.DataFrame(prof), "unknown": unk}


def exclusions(trials: pd.DataFrame, doublons=DOUBLONS) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Applique les critères pré-enregistrés (+ doublons, amendement 6).
    Renvoie (tableau par participant, essais retenus pour l'analyse des TR)."""
    per = trials.groupby("participant").agg(n_essais=("correct", "size"), exactitude=("correct", "mean"),
                                            sans_reponse=("timeout", "mean"), version=("version", "first"),
                                            appareil=("device", "first"), langue=("lang", "first"))
    per["doublon"] = per.index.isin(list(doublons))
    per["exclu"] = (per.n_essais < 30) | (per.exactitude < 0.80) | (per.sans_reponse > 0.20) | per.doublon  # ≥ 1 bloc complet
    keep = trials[~trials.participant.isin(per.index[per.exclu])]
    keep = keep[keep.correct & ~keep.timeout & (keep.rt >= 200)].copy()
    keep["log_rt"] = np.log(keep.rt)
    return per, keep


def loo_typicality(ratings: pd.DataFrame, participants) -> pd.DataFrame:
    """Typicalité de chaque item pour chaque participant = moyenne des notes des AUTRES participants.
    Pour qui n'a pas noté l'item (version courte, abandon avant les notes, mot inconnu), les « autres » sont tous les notateurs."""
    s = ratings.groupby("item_id").rating.agg(["sum", "count"])
    grid = pd.MultiIndex.from_product([list(participants), s.index], names=["participant", "item_id"]).to_frame(index=False)
    grid = grid.merge(ratings[["participant", "item_id", "rating"]], how="left").merge(s, left_on="item_id", right_index=True)
    own = grid.rating.fillna(0)
    grid["typ_loo"] = (grid["sum"] - own) / (grid["count"] - grid.rating.notna())
    return grid[["participant", "item_id", "typ_loo", "rating"]].rename(columns={"rating": "typ_propre"})


def h1_pipeline(trials: pd.DataFrame, ratings: pd.DataFrame, doublons=DOUBLONS, sans_items=()) -> pd.DataFrame:
    """Toute la chaîne H1 (exclusions → typicalité leave-one-out → pentes), pour les analyses de sensibilité."""
    per, kept = exclusions(trials, doublons)
    valid = per.index[~per.exclu]
    kept = kept.merge(loo_typicality(ratings[ratings.participant.isin(valid)], valid), on=["participant", "item_id"], how="left")
    yes = kept[(kept.is_member == 1) & ~kept.item.isin(sans_items)]
    return h1_slopes(yes)


def mean_ci(x: np.ndarray, conf: float = 0.95) -> tuple[float, float, float]:
    x = np.asarray(x, float)
    m, se = x.mean(), x.std(ddof=1) / np.sqrt(len(x))
    h = se * stats.t.ppf((1 + conf) / 2, len(x) - 1)
    return m, m - h, m + h


def h1_slopes(rt_yes: pd.DataFrame, col: str = "typ_loo") -> pd.DataFrame:
    """Pente log(TR) ~ typicalité par participant (essais « oui » corrects)."""
    rows = []
    for pid, g in rt_yes.groupby("participant"):
        g = g.dropna(subset=[col])
        if g[col].nunique() > 2 and len(g) >= 10:
            res = stats.linregress(g[col], g.log_rt)
            rows.append({"participant": pid, "pente": res.slope, "n": len(g)})
    return pd.DataFrame(rows)


def one_sample_test(x: pd.Series) -> dict:
    t = stats.ttest_1samp(x, 0, alternative="less")
    m, lo, hi = mean_ci(x)
    return {"N": len(x), "moyenne": m, "IC95_bas": lo, "IC95_haut": hi, "t": t.statistic, "p_unilatéral": t.pvalue,
            "d_Cohen": m / x.std(ddof=1)}


# ------------------------------------------------------------------ agents
def load_agents(path: Path) -> pd.DataFrame:
    """Archive JSONL → une ligne par (modèle, persona, échantillon, item)."""
    rows = []
    if not Path(path).exists():
        return pd.DataFrame(columns=["model", "persona_id", "category", "sample", "item", "rating"])
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        r = json.loads(line)
        if r["ratings"]:
            for item, v in r["ratings"].items():
                rows.append({"model": r["model"].split("/")[-1], "persona_id": r["persona_id"], "category": r["category"],
                             "sample": r["sample"], "item": item, "rating": v})
    a = pd.DataFrame(rows)
    return a.merge(STIM[["item", "item_id", "cat_type"]], on="item", how="left") if len(a) else a


def _corr(x: np.ndarray, y: np.ndarray) -> float:
    m = ~np.isnan(x) & ~np.isnan(y)
    return np.corrcoef(x[m], y[m])[0, 1] if m.sum() >= 5 else np.nan


def permutation_twins(h_mat: np.ndarray, t_mat: np.ndarray, n_perm: int = 10000, seed: int = 0) -> dict:
    """h_mat, t_mat : participants × items (mêmes lignes = paires humain/jumeau ; NaN = item non noté).
    Corrélation sur les items notés par les deux. Statistique = moyenne diagonale − moyenne hors diagonale."""
    n = len(h_mat)
    C = np.array([[_corr(h_mat[i], t_mat[j]) for j in range(n)] for i in range(n)])
    off = ~np.eye(n, dtype=bool)
    stat = np.nanmean(np.diag(C)) - np.nanmean(C[off])
    rng = np.random.default_rng(seed)
    null = []
    for _ in range(n_perm):
        Cp = C[:, rng.permutation(n)]
        null.append(np.nanmean(np.diag(Cp)) - np.nanmean(Cp[off]))
    return {"C": C, "stat": stat, "p": (np.sum(np.array(null) >= stat) + 1) / (n_perm + 1)}
