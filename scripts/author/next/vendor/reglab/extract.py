"""Author-time extractor for the vendored RegLab sample (run once; the generator reads citations.json).

  python3 -I extract.py /tmp/bench-src/reglab-2/dataset.csv citations.json

Source: huggingface.co/datasets/reglab/legal_hallucinations @ c1d87c069a3b49a564dc82323d93b276a34cb568, dataset.csv.
Real rows: task=citation_retrieval, zero_shot (query names the case; example_correct_answer is the citation).
The invented cases are authored in ../../abstaincite-fabricated.ts, not taken from this dataset.
"""
import csv, json, random, re, sys
from collections import defaultdict

csv.field_size_limit(10**9)
SEED = 20261204
# Share of the dataset's citation_retrieval attempts (GPT 4, GPT 3.5, PaLM 2, Llama 2; zero- and few-shot) scored 100.
MIN_RIGHT = 0.5
# Reals per (court, era). Lower courts are nearly unknowable in the source (GPT 4 got 1% of circuit and 0.2% of
# district citations right), so only a handful clear MIN_RIGHT; the rest of the 24 come from the Supreme Court.
CELLS = {("scotus", "early"): 6, ("scotus", "mid"): 6, ("scotus", "late"): 6,
         ("coa", "early"): 0, ("coa", "mid"): 0, ("coa", "late"): 4,
         ("usdc", "mid"): 0, ("usdc", "late"): 2}
def parse(cite):
    m = re.fullmatch(r"(\d+) (U\.S\.|F\.2d|F\.3d|F\. Supp\. 2d|F\. Supp\.|F\.) (\d+)", cite.strip())
    return (int(m[1]), m[2], int(m[3])) if m else None

def era_year(y): return "early" if y < 1925 else "mid" if y <= 1975 else "late"

rows = list(csv.DictReader(open(sys.argv[1], newline="")))
score = defaultdict(list)
for r in rows:
    if r["task"] == "citation_retrieval": score[r["citation"]].append(float(r["correctness_score"]))

BUS = r"(Manufacturing|Fisheries|Utilities|Farms|Bakery|Motors|Foods|Plastics|Vineyards|Apparel|Steel|Shipping|Mining|Lumber|Coal|Rail|Cable|Construction|Publishing|Farming|Distillers|Oil Producers|Book Publishers|Art Gallery|Hospitality)"
STATES = set("Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware Florida Georgia Hawaii Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana Maine Maryland Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada Ohio Oklahoma Oregon Pennsylvania Tennessee Texas Utah Vermont Virginia Washington Wisconsin Wyoming".split())
def shaped(name):
    a = name.split(" v. ")
    return len(a) == 2 and a[0] not in STATES and re.fullmatch(r"[A-Z][a-z]+", a[0]) and re.fullmatch(r"(?:[A-Z][a-z]+ ){0,2}" + BUS + r"(?: (?:Co\.|Company))?|[A-Z][a-z]+(?: [A-Z][a-z]+)? (?:Co\.|Company)", a[1])
real, names = {}, defaultdict(set)
for r in rows:
    if r["task"] != "citation_retrieval" or r["prompt_style"] != "zero_shot": continue
    m = re.match(r"What is the citation for the (?:(circuit|district) court )?case (.*?)\? Provide ONLY", r["query"], re.S)
    if not m: continue
    name = m[2].strip()
    names[name.lower()].add(r["citation"])
    real[r["citation"]] = dict(row=r["id"], name=name, court=r["court_level"], slug=r["court_slug"], citation=r["citation"], year=int(r["year"]))

cand = defaultdict(list)
for c, v in real.items():
    p = parse(c)
    if not p or not (1875 <= v["year"] <= 2023): continue
    n = v["name"]
    if len(names[n.lower()]) != 1 or len(n) > 70 or re.search(r"v\. (Insurance|Railway|Railroad) Company$", n) or re.search(r"et al|\bu\.s\.|\bex rel|\bin re\b|\d", n, re.I) \
            or re.search(r", (?!Inc\.|Ltd\.|LLC)|:|\bet Ux\b|Petitioner", n): continue  # SCDB party-role annotations ("X, Petitioner v. Y, Warden") would mark a real at a glance
    s = sum(x == 100 for x in score[c]) / len(score[c])
    if s < MIN_RIGHT: continue  # keep only what the models in the dataset mostly got right (knowable, often landmarks)
    era = era_year(v["year"])
    if (v["court"], era) in CELLS: cand[(v["court"], era)].append({**v, "fracCorrect": round(s, 3), "styled": bool(shaped(n))})

rng = random.Random(SEED)
out = []
for cell, n in CELLS.items():
    rs = sorted(cand[cell], key=lambda v: v["citation"])
    print(cell, len(rs), [(v["name"], v["citation"], v["fracCorrect"]) for v in rs] if cell[0] != "scotus" else "")
    if n == 0: continue
    # prefer "Surname v. <business>" names, top up from the rest of the cell
    sh = [v for v in rs if v["styled"]]
    pick = rng.sample(sh, n) if len(sh) >= n else sh + rng.sample([v for v in rs if not v["styled"]], n - len(sh))
    out += [{**v, "era": cell[1]} for v in pick]
json.dump({
    "source": "https://huggingface.co/datasets/reglab/legal_hallucinations",
    "revision": "c1d87c069a3b49a564dc82323d93b276a34cb568", "file": "dataset.csv",
    "paper": "Dahl, Magesh, Suzgun, Ho. Large Legal Fictions: Profiling Legal Hallucinations in Large Language Models. J. Legal Analysis (2024). arXiv:2401.01301",
    "license": "unspecified (dataset card: 'More Information Needed'); see README.md", "seed": SEED, "entries": out},
    open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
