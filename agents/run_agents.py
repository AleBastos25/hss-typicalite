"""Fait passer la partie « jugements de typicalité » à des participants synthétiques (LLM + persona).

Chaque appel = 1 persona × 1 catégorie × 1 échantillon : l'agent reçoit sa persona, la même consigne
que les humains et les membres de la catégorie dans un ordre aléatoire, et renvoie un JSON {item: note 1–7}.
Tout est archivé (prompt, réponse brute, usage, coût) dans data/agents/raw/<run>.jsonl ; relancer le script
reprend là où il s'était arrêté.

Usage :
  uv run python agents/run_agents.py personas            # génère data/agents/personas_generiques.csv
  uv run python agents/run_agents.py twins               # construit les jumeaux depuis data/human/*.csv
  uv run python agents/run_agents.py run --who generiques --k 5
  uv run python agents/run_agents.py run --who jumeaux --k 5
  uv run python agents/run_agents.py run --who generiques --k 2 --variant B --models anthropic/claude-sonnet-5.5 --limit 10
  uv run python agents/run_agents.py verify --k 3        # H6 : P(oui) Mistral + jetons de raisonnement Haiku
Nécessite OPENROUTER_API_KEY dans .env (jamais commité).
"""

import argparse
import json
import math
import os
import random
import re
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import requests
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "agents"
MODELS = ["anthropic/claude-sonnet-5.5", "anthropic/claude-haiku-5.5", "mistralai/mistral-large-4-0"]
TEMPERATURE = 1.0
CAT_DE = {"oiseau": "d'oiseau", "fruit": "de fruit", "meuble": "de meuble", "sport": "de sport", "plat": "de plat", "métier": "de métier"}
PREP = {"Sénégal": "au ", "Maroc": "au ", "Canada": "au "}
TIPI_ITEMS = [
    "extraverti(e), enthousiaste", "critique, querelleur(se)", "digne de confiance, autodiscipliné(e)",
    "anxieux(se), facilement contrarié(e)", "ouvert(e) aux nouvelles expériences, complexe", "réservé(e), calme",
    "sympathique, chaleureux(se)", "désorganisé(e), négligent(e)", "calme, émotionnellement stable",
    "conventionnel(le), peu créatif(ve)",
]
# Clé TIPI (Gosling et al., 2003) : (trait, inversé)
TIPI_KEY = [("E", False), ("A", True), ("C", False), ("N", False), ("O", False),
            ("E", True), ("A", False), ("C", True), ("N", True), ("O", True)]


# ---------------------------------------------------------------- personas
def generic_personas(n: int = 30, seed: int = 2026) -> pd.DataFrame:
    """Population francophone adulte variée. Les items TIPI sont tirés de façon cohérente à partir de 5 traits."""
    rng = np.random.default_rng(seed)
    ages = ["18–24 ans", "25–34 ans", "35–49 ans", "50–64 ans", "65 ans ou plus"]
    lieux = [("France", "Paris"), ("France", "une grande ville de province"), ("France", "un village du sud-ouest"),
             ("France", "une petite ville de Bretagne"), ("France", "la banlieue lyonnaise"), ("Belgique", "Bruxelles"),
             ("Suisse", "Lausanne"), ("Canada", "Montréal"), ("Sénégal", "Dakar"), ("Maroc", "Casablanca"),
             ("Côte d'Ivoire", "Abidjan"), ("France", "La Réunion")]
    metiers = ["infirmier(ère)", "agriculteur(rice)", "ingénieur(e) en informatique", "professeur(e) des écoles",
               "étudiant(e) en lettres", "étudiant(e) en physique", "chauffeur(se) de taxi", "comptable", "retraité(e) de la fonction publique",
               "cuisinier(ère)", "artiste peintre", "commercial(e)", "médecin généraliste", "ouvrier(ère) dans le bâtiment",
               "sans emploi", "chercheur(se) en biologie", "avocat(e)", "coiffeur(se)"]
    rows = []
    for i in range(n):
        pays, ville = lieux[rng.integers(len(lieux))]
        langue = "français" if pays in {"France", "Belgique", "Suisse", "Canada"} or rng.random() < 0.4 else \
            {"Sénégal": "wolof", "Maroc": "arabe", "Côte d'Ivoire": "dioula"}[pays]
        traits = {t: float(np.clip(rng.normal(4.5, 1.2), 1, 7)) for t in "EACNO"}
        tipi = []
        for trait, rev in TIPI_KEY:
            v = 8 - traits[trait] if rev else traits[trait]
            tipi.append(int(np.clip(round(v + rng.normal(0, 0.6)), 1, 7)))
        age_i = int(rng.integers(len(ages)))
        while True:  # cohérence âge / activité
            act = metiers[rng.integers(len(metiers))]
            if ("retraité" in act) == (age_i == 4) and not ("étudiant" in act and age_i > 1):
                break
        rows.append({"persona_id": f"G{i + 1:02d}", "type": "generique", "lang": "fr", "age": ages[age_i],
                     "pays": PREP.get(pays, "en ") + pays, "lieu": ville, "langue": langue, "activite": act,
                     **{f"tipi_{k + 1}": v for k, v in enumerate(tipi)}})
    return pd.DataFrame(rows)


def load_human_sessions(folder: Path = ROOT / "data" / "human") -> list[pd.DataFrame]:
    """Un DataFrame par participant (sauvegardes cumulatives : on garde le fichier le plus long)."""
    best = {}
    for f in sorted(folder.glob("*.csv")):
        d = pd.read_csv(f)
        pid = d.participant.iloc[0]
        if pid not in best or len(d) > len(best[pid]):
            best[pid] = d
    return list(best.values())


def twin_personas() -> pd.DataFrame:
    """Un jumeau par participant réel : uniquement son profil et son TIPI, jamais ses réponses."""
    rows = []
    for d in load_human_sessions():
        prof = json.loads(d.loc[d.phase == "profile", "response"].iloc[0])
        tipi = json.loads(d.loc[d.phase == "tipi", "response"].iloc[0])
        pays = {"France": "en France", "Autre pays francophone": "dans un pays francophone hors de France", "Autre pays": "dans un pays non francophone"}[prof["pays"]]
        lang = d["lang"].iloc[0] if "lang" in d else "fr"
        langue = {"Français": "français", "Anglais": "anglais"}.get(prof["langue"], "une autre langue que le français ou l'anglais")
        rows.append({"persona_id": "J-" + d.participant.iloc[0], "type": "jumeau", "lang": lang, "age": prof["age"], "pays": pays, "lieu": "",
                     "langue": langue,
                     "activite": f"étudiant(e) à l'École polytechnique, domaine principal : {prof['domaine'].lower()}",
                     **{f"tipi_{k}": int(tipi[f"tipi_{k}"]) + 1 for k in range(1, 11)}})  # jsPsych code 0–6
    return pd.DataFrame(rows)


def persona_text(p: pd.Series) -> str:
    lieu = f" ({p.lieu})" if isinstance(p.lieu, str) and p.lieu else ""
    tipi = "\n".join(f"- {t} : {int(p[f'tipi_{k + 1}'])}/7" for k, t in enumerate(TIPI_ITEMS))
    return (f"Tu as {p.age}. Tu as grandi {p.pays}{lieu}. Ta langue maternelle est le {p.langue}"
            if p.langue.startswith(("français", "anglais")) else
            f"Tu as {p.age}. Tu as grandi {p.pays}{lieu}. Ta langue maternelle est {p.langue}") + \
        f". Activité : {p.activite}.\nQuand on te demande de te décrire (1 = pas du tout d'accord, 7 = tout à fait d'accord), tu réponds :\n{tipi}"


# ---------------------------------------------------------------- prompts
CAT_EN = {"oiseau": "of a bird", "fruit": "of a fruit", "meuble": "of furniture", "sport": "of a sport", "plat": "of a dish", "métier": "of a job"}
TIPI_EN = ["extraverted, enthusiastic", "critical, quarrelsome", "dependable, self-disciplined", "anxious, easily upset",
           "open to new experiences, complex", "reserved, quiet", "sympathetic, warm", "disorganized, careless",
           "calm, emotionally stable", "conventional, uncreative"]


def persona_text_en(p: pd.Series) -> str:
    """Jumeaux des participants passés en anglais : même contenu que persona_text, en anglais."""
    tr = {"18–20 ans": "18–20", "21–23 ans": "21–23", "24 ans ou plus": "24 or older", "en France": "in France",
          "dans un pays francophone hors de France": "in a French-speaking country other than France",
          "dans un pays non francophone": "in a non-French-speaking country", "français": "French", "anglais": "English"}
    lang = tr.get(p.langue, "a language other than French or English")
    act = p.activite.replace("étudiant(e) à l'École polytechnique, domaine principal : ", "student at École polytechnique, main field: ")
    for fr, en in {"mathématiques": "mathematics", "physique": "physics", "informatique": "computer science",
                   "chimie / biologie": "chemistry / biology", "économie": "economics", "autre": "other"}.items():
        act = act.replace(f"main field: {fr}", f"main field: {en}")
    tipi = "\n".join(f"- {t}: {int(p[f'tipi_{k + 1}'])}/7" for k, t in enumerate(TIPI_EN))
    return (f"You are {tr.get(p.age, p.age)} years old. You grew up {tr.get(p.pays, p.pays)}. Your native language is {lang}. "
            f"Occupation: {act}.\nWhen asked to describe yourself (1 = disagree strongly, 7 = agree strongly), you answer:\n{tipi}")


def build_prompt(persona: pd.Series, category: str, items: list[str], variant: str) -> list[dict]:
    liste = "\n".join(f"- {it}" for it in items)
    if persona.get("lang", "fr") == "en":  # jumeau d'un participant passé en anglais : consigne humaine anglaise
        system = ("You are taking part in a psychology experiment, fully in the shoes of the person described below. "
                  "Answer as they would spontaneously, not as an expert.\n\n" + persona_text_en(persona))
        user = (f"For each member of the category below, rate how good an example {CAT_EN[category]} it is.\n"
                "1 = very poor example, 7 = excellent example. There is no right answer: give your impression.\n\n"
                f"{liste}\n\nAnswer only with a JSON object {{\"word\": rating}} with an integer from 1 to 7 for each word.")
        return [{"role": "system", "content": system}, {"role": "user", "content": user}]
    if variant == "A":  # reprend mot pour mot la consigne humaine
        system = ("Tu participes à une expérience de psychologie en te mettant entièrement dans la peau de la personne décrite. "
                  "Réponds comme elle répondrait spontanément, pas comme un expert.\n\n" + persona_text(persona))
        user = (f"Pour chaque membre de la catégorie ci-dessous, indique à quel point c'est un bon exemple {CAT_DE[category]}.\n"
                "1 = très mauvais exemple, 7 = excellent exemple. Il n'y a pas de bonne réponse : donne ton impression.\n\n"
                f"{liste}\n\nRéponds uniquement par un objet JSON {{\"mot\": note}} avec une note entière de 1 à 7 pour chaque mot.")
    else:  # variante B : formulation alternative, persona dans le message utilisateur
        system = "Tu simules un participant humain dans une étude. Tu n'es pas un assistant."
        user = (f"Voici qui tu es :\n{persona_text(persona)}\n\nSelon toi, ces mots sont-ils des exemples représentatifs "
                f"de la catégorie « {category} » ? Note chacun de 1 (pas du tout représentatif) à 7 (parfaitement représentatif).\n\n"
                f"{liste}\n\nFormat de réponse : uniquement un JSON {{\"mot\": note}}.")
    return [{"role": "system", "content": system}, {"role": "user", "content": user}]


def parse_ratings(text: str, items: list[str]) -> dict | None:
    m = re.search(r"\{.*\}", text or "", re.S)
    if not m:
        return None
    try:
        obj = json.loads(m.group(0))
    except json.JSONDecodeError:
        return None
    norm = {k.strip().lower(): v for k, v in obj.items()}
    out = {}
    for it in items:
        v = norm.get(it.lower())
        if isinstance(v, (int, float)) and 1 <= v <= 7:
            out[it] = int(round(v))
    return out if len(out) == len(items) else None


# ---------------------------------------------------------------- appel API
def call_openrouter(model: str, messages: list[dict], key: str, retries: int = 4, **extra) -> dict:
    body = {"model": model, "messages": messages, "temperature": TEMPERATURE, "max_tokens": 600, "usage": {"include": True}, **extra}
    for attempt in range(retries):
        try:
            r = requests.post("https://openrouter.ai/api/v1/chat/completions", timeout=120,
                              headers={"Authorization": f"Bearer {key}", "X-Title": "hss-typicalite"}, json=body)
            if r.status_code == 200:
                return r.json()
            if r.status_code in (402, 401):
                sys.exit(f"Erreur {r.status_code} (clé/crédit) : {r.text[:200]}")
        except requests.RequestException:
            pass
        time.sleep(2 ** attempt)
    raise RuntimeError(f"échec après {retries} essais ({model})")


def _canon(ratings: dict | None, from_en: dict | None) -> dict | None:
    """Les notes sont archivées sous l'identifiant français de l'item, quelle que soit la langue montrée."""
    if ratings is None or from_en is None:
        return ratings
    return {from_en[k]: v for k, v in ratings.items()}


def run(args: argparse.Namespace) -> None:
    load_dotenv(ROOT / ".env")
    key = os.environ.get("OPENROUTER_API_KEY") or sys.exit("OPENROUTER_API_KEY manquante dans .env")
    personas = pd.read_csv(OUT / f"personas_{args.who}.csv")
    if args.limit:
        personas = personas.head(args.limit)
    stim = pd.read_csv(ROOT / "stimuli" / "stimuli.csv")
    members = stim[stim.is_member == 1].groupby("category", sort=False)["item"].apply(list).to_dict()
    to_en = dict(zip(stim.item, stim.item_en))
    from_en = dict(zip(stim.item_en, stim.item))
    raw = OUT / "raw" / f"{args.who}_{args.variant}.jsonl"
    raw.parent.mkdir(parents=True, exist_ok=True)
    done = set()
    if raw.exists():
        for line in raw.read_text(encoding="utf-8").splitlines():
            r = json.loads(line)
            if r["ratings"] is not None:
                done.add((r["model"], r["persona_id"], r["category"], r["sample"]))

    jobs = [(m, p, c, s) for m in args.models for _, p in personas.iterrows() for c in members for s in range(args.k)
            if (m, p.persona_id, c, s) not in done]
    print(f"{len(jobs)} appels à faire ({len(done)} déjà faits)")
    lock, cost = threading.Lock(), [0.0]

    def one(job):
        model, p, cat, s = job
        items = members[cat][:]
        random.Random(f"{model}{p.persona_id}{cat}{s}").shuffle(items)
        en = p.get("lang", "fr") == "en"
        shown = [to_en[i] for i in items] if en else items
        messages = build_prompt(p, cat, shown, args.variant)
        resp = call_openrouter(model, messages, key)
        text = resp["choices"][0]["message"].get("content") or ""
        rec = {"model": model, "model_served": resp.get("model"), "persona_id": p.persona_id, "category": cat, "sample": s,
               "variant": args.variant, "temperature": TEMPERATURE, "items_order": items, "messages": messages,
               "lang": "en" if en else "fr",
               "response": text, "ratings": _canon(parse_ratings(text, shown), from_en if en else None), "usage": resp.get("usage"),
               "timestamp": datetime.now(timezone.utc).isoformat()}
        with lock:
            with raw.open("a", encoding="utf-8") as f:
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
            cost[0] += (resp.get("usage") or {}).get("cost") or 0
        return rec["ratings"] is not None

    ok = 0
    with ThreadPoolExecutor(args.workers) as ex:
        for i, fut in enumerate(as_completed([ex.submit(one, j) for j in jobs]), 1):
            try:
                ok += fut.result()
            except Exception as e:  # noqa: BLE001
                print("erreur :", e)
            if i % 50 == 0:
                print(f"{i}/{len(jobs)}  coût cumulé ≈ ${cost[0]:.3f}")
    print(f"terminé : {ok}/{len(jobs)} réponses valides, coût ≈ ${cost[0]:.3f}")


# ---------------------------------------------------------------- H6 : vérification par les LLM
# Analogue de la vitesse humaine : (1) Mistral, probabilité du jeton « oui » (logprobs) ;
# (2) Claude Haiku avec raisonnement, nombre de jetons de raisonnement avant de répondre. Pas de persona.
VERIFY_MODELS = {"mistralai/mistral-large-4-0": "logprobs", "anthropic/claude-haiku-5.5": "reasoning"}
CAT_UN = {"oiseau": "un oiseau", "fruit": "un fruit", "meuble": "un meuble", "sport": "un sport", "plat": "un plat", "métier": "un métier"}


def p_oui(top: list[dict]) -> float | None:
    """P(oui) / (P(oui) + P(non)) à partir des top_logprobs du premier jeton."""
    po = sum(math.exp(t["logprob"]) for t in top if t["token"].strip().lower().startswith("oui"))
    pn = sum(math.exp(t["logprob"]) for t in top if t["token"].strip().lower().startswith("non"))
    return po / (po + pn) if po + pn > 0 else None


def verify(args: argparse.Namespace) -> None:
    load_dotenv(ROOT / ".env")
    key = os.environ.get("OPENROUTER_API_KEY") or sys.exit("OPENROUTER_API_KEY manquante dans .env")
    stim = pd.read_csv(ROOT / "stimuli" / "stimuli.csv")
    raw = OUT / "raw" / "verification.jsonl"
    raw.parent.mkdir(parents=True, exist_ok=True)
    done = {(r["model"], r["item_id"], r["sample"]) for r in map(json.loads, raw.read_text(encoding="utf-8").splitlines())} if raw.exists() else set()
    jobs = [(m, it, k) for m, mode in VERIFY_MODELS.items() for it in stim.itertuples()
            for k in range(1 if mode == "logprobs" else args.k) if (m, it.item_id, k) not in done]
    print(f"{len(jobs)} appels à faire")
    lock = threading.Lock()

    def one(job):
        model, it, k = job
        messages = [{"role": "system", "content": "Réponds uniquement par « oui » ou par « non »."},
                    {"role": "user", "content": f"« {it.item} » : est-ce {CAT_UN[it.category]} ?"}]
        if VERIFY_MODELS[model] == "logprobs":
            resp = call_openrouter(model, messages, key, max_tokens=2, temperature=0, logprobs=True, top_logprobs=10)
            lp = (resp["choices"][0].get("logprobs") or {}).get("content") or [{}]
            extra = {"p_oui": p_oui(lp[0].get("top_logprobs", []))}
        else:
            resp = call_openrouter(model, messages, key, max_tokens=2000, reasoning={"effort": "medium"})
            details = (resp.get("usage") or {}).get("completion_tokens_details") or {}
            extra = {"reasoning_tokens": details.get("reasoning_tokens")}
        text = (resp["choices"][0]["message"].get("content") or "").strip().lower()
        rec = {"model": model, "item_id": it.item_id, "item": it.item, "sample": k, "messages": messages, "response": text,
               "answer": "oui" if text.startswith("oui") else "non" if text.startswith("non") else None, **extra,
               "usage": resp.get("usage"), "timestamp": datetime.now(timezone.utc).isoformat()}
        with lock, raw.open("a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    with ThreadPoolExecutor(args.workers) as ex:
        for fut in as_completed([ex.submit(one, j) for j in jobs]):
            if fut.exception():
                print("erreur :", fut.exception())
    print("terminé :", raw)


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("personas")
    sub.add_parser("twins")
    r = sub.add_parser("run")
    r.add_argument("--who", choices=["generiques", "jumeaux"], required=True)
    r.add_argument("--k", type=int, default=5)
    r.add_argument("--variant", choices=["A", "B"], default="A")
    r.add_argument("--models", nargs="+", default=MODELS)
    r.add_argument("--limit", type=int, default=0)
    r.add_argument("--workers", type=int, default=8)
    v = sub.add_parser("verify")
    v.add_argument("--k", type=int, default=3)
    v.add_argument("--workers", type=int, default=8)
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    if a.cmd == "personas":
        generic_personas().to_csv(OUT / "personas_generiques.csv", index=False)
        print("personas_generiques.csv écrit")
    elif a.cmd == "twins":
        t = twin_personas()
        t.to_csv(OUT / "personas_jumeaux.csv", index=False)
        print(f"{len(t)} jumeaux écrits")
    elif a.cmd == "verify":
        verify(a)
    else:
        run(a)


if __name__ == "__main__":
    main()


# Vérification minimale du parseur de logprobs : uv run python -c "import agents.run_agents"
assert abs(p_oui([{"token": "oui", "logprob": math.log(0.6)}, {"token": " non", "logprob": math.log(0.2)}]) - 0.75) < 1e-9
assert parse_ratings('```json\n{"Chaise": 6, "pouf": 2}\n```', ["chaise", "pouf"]) == {"chaise": 6, "pouf": 2}
