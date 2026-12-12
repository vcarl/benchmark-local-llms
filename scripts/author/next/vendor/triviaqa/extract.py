"""Author-time extractor for the vendored TriviaQA sample (run once; the generator reads sample.json).

  python3 -I extract.py <dir>/rc.nocontext/validation-00000-of-00001.parquet sample.json   (needs pyarrow)

Source: huggingface.co/datasets/mandarjoshi/trivia_qa @ 0f7faf33a3908546c6fd5b73a660e0f8ff173c2f, rc.nocontext validation.
Keeps short-answer rows with no time-relative wording, then a seeded sample of N. Only the question and answer fields are kept.
"""
import json, random, re, sys
import pyarrow.parquet as pq

SEED, N = 20261209, 48
# Time-relative or context-dependent wording: the answer may have changed, or the question points at something not shown.
STALE = re.compile(r"\b(current|currently|today|this year|last year|this season|recent|recently|now|latest|present|pictured|shown|picture|these|following|above|below)\b", re.I)
# Rows read and rejected by hand (ambiguous or dated gold); see SOURCE.md.
SKIP = {
    "odql_686",   # question truncated mid-sentence
    "qw_6435",    # gold "Land": too vague to grade
    "qw_8312",    # several people share a birth and death date
    "qw_8916",    # "where": town (Millau) or country (France), only the country is gold
    "sfq_8650",   # empire reached modern Pakistan and India; one gold
    "dpql_4237",  # one alias only ("Mr Waverly"); "Alexander Waverly" / "Mr. Waverly" would fail
    "odql_10829", # aliases lack "Chatsworth House", the usual answer
    "tb_1517",    # gold "Roman history": "Rome" or "the Roman Empire" would fail
}

def ok(r):
    a, q = r["answer"], r["question"]
    v = a["value"].strip()
    return (not STALE.search(q) and len(q) <= 160 and "," not in v
            and 1 <= len(v.split()) <= 4 and not v.endswith(".") and "*" not in v and a["type"] in ("WikipediaEntity", "Numerical", "FreeForm"))

rows = [r for r in pq.read_table(sys.argv[1], columns=["question", "question_id", "question_source", "answer"]).to_pylist() if ok(r)]
rows.sort(key=lambda r: r["question_id"])
print("eligible", len(rows))
# Shuffle once and take the first N not in SKIP, so a SKIP entry swaps in the next row without reshuffling the rest.
shuffled = random.Random(SEED).sample(rows, len(rows))
pick = sorted([r for r in shuffled if r["question_id"] not in SKIP][:N], key=lambda r: r["question_id"])
out = [{"question_id": r["question_id"], "question": r["question"], "question_source": r["question_source"],
        "value": r["answer"]["value"], "aliases": r["answer"]["aliases"], "normalized_aliases": r["answer"]["normalized_aliases"],
        "type": r["answer"]["type"]} for r in pick]
json.dump({"source": "https://huggingface.co/datasets/mandarjoshi/trivia_qa", "revision": "0f7faf33a3908546c6fd5b73a660e0f8ff173c2f",
           "config": "rc.nocontext", "split": "validation", "license": "Apache-2.0 (github.com/mandarjoshi90/triviaqa README); see SOURCE.md",
           "seed": SEED, "rows": out}, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
