"""Re-derive clauses.json from the CUAD v1 release. Usage: python3 -I extract.py CUADv1.json out.json
Source: https://github.com/TheAtticusProject/cuad (data.zip, repo revision in clauses.json), CC-BY-4.0.
Keeps party-neutral, self-contained clauses that contain exactly one substitutable span.
With a third argument, also writes body.json: the hand-picked, party-neutral, number-free
clauses (BODY below) the amendments generator uses as the body of each agreement.
With a fourth argument, also writes hosting.json: one complete CUAD contract (HOSTING below),
the base agreement of the long-file item amend_file, with the adaptations ADAPT_HOSTING lists."""
import json, random, re, sys

STATES = "Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware Florida Georgia Hawaii Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana Maine Maryland Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada Ohio Oklahoma Oregon Pennsylvania Tennessee Texas Utah Vermont Virginia Washington Wisconsin Wyoming".split()
OK = set("Agreement Party Parties State Laws Law Term Effective Date Initial Renewal Dollars US USA United States New York Jersey Hampshire Mexico Carolina Dakota Convention Contracts International Sale Goods Nations Bankruptcy Code Notwithstanding Either Neither Unless Except Thereafter This Such Any In If The A Upon After Each".split()) | set(STATES)
W = "one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|forty-five|fifty|sixty|seventy|ninety|hundred|and|eighty"
NUM = r"\b(?P<span>(?:(?:%s) )+\(\d+\)) days" % W
TYPES = {  # CUAD category -> (our type, span regex, group-0 is the span)
    "Notice Period To Terminate Renewal": ("renewal-notice", NUM),
    "Termination For Convenience": ("termination-convenience", NUM),
    "Cap On Liability": ("liability-cap", r"(?P<span>\$[\d,]{5,})"),
    "Governing Law": ("governing-law", r"State of (?P<span>%s)\b" % "|".join(STATES)),
    "Anti-Assignment": ("anti-assignment", r"(?P<span>prior written consent)"),
}

def clean(t):
    return re.sub(r"\s+", " ", t).strip()

def ok(t, rx):
    if not t[0].isupper() or not t.endswith(".") or re.search(r"\b[A-Z]{3,}\b", t) or t.startswith(("Agreement,", "The Parties may terminate its", "Client may", "A party wishing")):
        return False
    if not 60 <= len(t) <= 320 or re.search(r"[\[\]]|Section \d|Article|Exhibit|Schedule|\(\w\)", t):
        return False
    caps_ok = "$" in rx
    if (sum(c.isupper() for c in t) > 0.25 * len(t) and not caps_ok) or len(re.findall(rx, t)) != 1:
        return False
    if caps_ok:
        return not re.search(r"(?<=[a-z,;] )[A-Z][a-z]+", t) and not re.search(r"'S\b|[a-z]'s\b", t)
    caps = re.findall(r"(?<=[a-z,;] )[A-Z][A-Za-z]+", t)
    return all(w in OK for w in caps) and not re.search(r"'s\b", t.replace("Party's", ""))

# Liability caps name the real parties; these are adapted to the roles Supplier/Customer
# (recorded in each clause's "adapted" field, as CC-BY-4.0 requires for changes).
ADAPT = [
    ("For any cause of action arising under this", [("--------------- ", ""), ("Nortel's liability to Entrust, and Entrust's liability to Nortel", "Supplier's liability to Customer, and Customer's liability to Supplier,"), ("Nortel", "Supplier")], "U.S.$5,000,000"),
    ("IBM's entire liability", [("IBM's", "Supplier's"), ("MSL's", "Customer's")], "$25,000"),
    ("Airspan Parties, taken as a whole", [("Airspan Parties, taken as a whole,", "Supplier"), ("Distributor's property", "Customer's property"), ("Airspan's negligence", "Supplier's negligence")], "one million US Dollars (US$1,000,000)"),
]

def adapt(data):
    out = []
    for doc in data:
        for q in doc["paragraphs"][0]["qas"]:
            if q["id"].endswith("__Cap On Liability"):
                for a in q["answers"]:
                    t = clean(a["text"])
                    for pre, reps, span in ADAPT:
                        if t.startswith(pre) and not any(o["text"] == t for o in out):
                            new = t
                            for old, rep in reps:
                                new = new.replace(old, rep)
                            out.append({"type": "liability-cap", "source": doc["title"], "text": t, "adapted_text": re.sub(r"\s+([,.])", r"\1", new), "span": span})
    return out

def main(src, out):
    data = json.load(open(src))["data"]
    pool, seen = {}, set()
    for doc in data:
        for q in doc["paragraphs"][0]["qas"]:
            cat = q["id"].split("__")[-1]
            if cat not in TYPES:
                continue
            typ, rx = TYPES[cat]
            for a in q["answers"]:
                t = clean(a["text"])
                if t not in seen and ok(t, rx):
                    seen.add(t)
                    m = re.search(rx, t)
                    pool.setdefault(typ, []).append({"type": typ, "source": doc["title"], "text": t, "span": m.group("span")})
    pool.pop("liability-cap", None)
    pool["liability-cap"] = adapt(data)
    rng = random.Random(20261204)
    clauses = []
    for typ, items in sorted(pool.items()):
        rng.shuffle(items)
        clauses += items[:10]
    meta = {
        "source": "https://github.com/TheAtticusProject/cuad (data.zip, CUADv1.json); project page https://www.atticusprojectai.org/cuad",
        "revision": "67faa0e6023b04fcaae6cc09497ab00e5d63a2a2 (repo HEAD fetched 2026-12-04); data.zip sha256 f8161d18bea4e9c05e78fa6dda61c19c846fb8087ea969c172753bc2f45b999a",
        "license": "CC-BY-4.0 (SPDX: CC-BY-4.0); stated in the dataset's own README (_LICENSE: 'CUAD is licensed under the Creative Commons Attribution 4.0 (CC BY 4.0) license.') and the Hugging Face card theatticusproject/cuad-qa",
        "attribution": "Hendrycks, Burns, Chen, Ball. CUAD: An Expert-Annotated NLP Dataset for Legal Contract Review. NeurIPS 2021 Datasets and Benchmarks. Contract text from SEC EDGAR filings, annotated by The Atticus Project. Clauses are verbatim except liability-cap entries, whose party names are replaced by Supplier/Customer (see adapted_text); whitespace is collapsed.",
        "seed": 20261204,
        "sampling": "per clause type: all clauses passing the party-neutral/one-span filter in extract.py, shuffled with the seed, first 10 kept",
        "clauses": clauses,
    }
    json.dump(meta, open(out, "w"), indent=1)
    print({k: len(v) for k, v in pool.items()}, len(clauses))

# Body sections: (section heading, verbatim clause prefix). Chosen to read as one coherent
# agreement: party-neutral, no numbers, nothing touching term, termination, liability,
# assignment or governing law (the slots the questions ask about).
BODY = [
    ("Insurance", "Each Party, at its own expense, shall maintain comprehensive general liability"),
    ("Insurance", "All insurance of an insuring Party must be"),
    ("Insurance", "Each Party will name the other Party (including its agents"),
    ("Insurance", "Each Party shall provide a certificate of insurance (or evidence of self-insurance) evidencing such coverage to the other Party upon written request."),
    ("Insurance", "Each party agrees to give the other party written notice, promptly, of any material change"),
    ("Insurance", "In addition, from time to time during the Term, each Party shall increase"),
    ("Insurance", "Each Party shall maintain such insurance for so long as it continues"),
    ("Records and Audit", "Either Party shall have the right from time to time to audit and make extracts"),
    ("Records and Audit", "These records shall be available for examination during normal business hours"),
    ("Records and Audit", "Such inspection shall be undertaken by an independent public accountant"),
    ("Records and Audit", "The accounting firm will execute a reasonable written confidentiality agreement"),
    ("Records and Audit", "In no event shall audits be made more frequently than semiannually"),
    ("Records and Audit", "Each Party will bear all costs and expenses it incurs in connection with preparing for"),
    ("Records and Audit", "The exercise by any Party in whole or in part, at any time of the right to inspect"),
    ("Trademarks and Intellectual Property", "Each party hereby grants to the other a non-exclusive, limited license to use its trademarks"),
    ("Trademarks and Intellectual Property", "Except as expressly provided herein, neither party shall have the right to use, or obtain an interest in"),
    ("Trademarks and Intellectual Property", "At no time during or after the term of this Agreement shall either party challenge"),
    ("Trademarks and Intellectual Property", "Ownership of any works to be created jointly by the parties"),
    ("General Covenants", "Each Party agrees that it will not circumvent or attempt to circumvent"),
    ("General Covenants", "Neither party shall solicit the employees of the other party"),
    ("General Covenants", "Notwithstanding the foregoing, nothing herein shall restrict or preclude the Parties' right to make generalized searches"),
    ("General Covenants", "For clarity, in no event shall any permitted delegation or subcontracting"),
    ("General Covenants", "Each Party will comply with any reasonable safety and security measures"),
    ("General Covenants", "Furthermore, each of the parties agree to cooperate fully with the other for any reasonable transition assistance"),
]

def body(src, out):
    data = json.load(open(src))["data"]
    found = {}
    for doc in data:
        for q in doc["paragraphs"][0]["qas"]:
            for a in q["answers"]:
                t = clean(a["text"])
                for i, (sec, pre) in enumerate(BODY):
                    if i not in found and t.startswith(pre) and t.endswith("."):
                        found[i] = {"section": sec, "source": doc["title"], "text": t}
    missing = [BODY[i][1] for i in range(len(BODY)) if i not in found]
    assert not missing, missing
    json.dump({"note": "Verbatim CUAD clauses (whitespace collapsed); see clauses.json for source, revision, licence and attribution.", "clauses": [found[i] for i in range(len(BODY))]}, open(out, "w"), indent=1)
    print(len(found), "body clauses")

# The full e-business Hosting Agreement (CUAD title prefix). Its real parties and signatures are
# replaced by fictional ones; the operative text is otherwise verbatim (whitespace collapsed,
# page numbers dropped, page-broken sentences rejoined, the HTML entity "&sbsp;" read as a space).
HOSTING = "BLUEFLYINC_03_27_2002-EX-10.27-e-business Hosting Agreement"
ADAPT_HOSTING = [
    ("located on the Internet at http://www.ibm.com/services/ e-business/aup.html", "located on the Internet at Provider's website"),
    ("International Business Machines Corporation", "Northvale Systems, Inc."),
    ("IBM Corp.", "Northvale Systems, Inc."),
    ("IBM", "Provider"),
    ("Bluefly, Inc.", "Harbor Mills LLC"),
]

def hosting(src, out):
    doc = next(d for d in json.load(open(src))["data"] if d["title"].startswith(HOSTING))
    t = doc["paragraphs"][0]["context"]
    t = t[t.index("Under this e-business Hosting Agreement"):t.index("Agreed and Accepted:")]
    t = re.sub(r"-{10,}", "\n", t.replace("&sbsp;", " "))
    lines = [re.sub(r"[ \t]+", " ", l).strip() for l in t.split("\n")]
    lines = [l for l in lines if l and not re.fullmatch(r"\d+", l)]
    joined = []
    for l in lines:
        heading = joined and re.fullmatch(r"\d+\.\d+ [^.]{1,50}", joined[-1])
        if joined and not heading and not re.search(r"[.:;)]$", joined[-1]) and re.match(r"[a-z]", l) and not re.match(r"[a-z]\. ", l):
            joined[-1] += " " + l
        else:
            joined.append(l)
    text = "\n".join(joined)
    for old, new in ADAPT_HOSTING:
        text = text.replace(old, new)
    json.dump({"source": doc["title"], "note": "Verbatim CUAD contract text (see clauses.json for source, revision, licence and attribution), adapted as listed: party names replaced, signature block removed, whitespace collapsed, page numbers dropped.", "adaptations": [list(a) for a in ADAPT_HOSTING], "text": text}, open(out, "w"), indent=1)
    print(len(text), "chars of hosting agreement")

main(sys.argv[1], sys.argv[2])
if len(sys.argv) > 3:
    body(sys.argv[1], sys.argv[3])
if len(sys.argv) > 4:
    hosting(sys.argv[1], sys.argv[4])
