# TriviaQA sample

- Source: https://huggingface.co/datasets/mandarjoshi/trivia_qa, config `rc.nocontext`, split `validation` (`rc.nocontext/validation-00000-of-00001.parquet`), revision `0f7faf33a3908546c6fd5b73a660e0f8ff173c2f`. Verified 2026-12-09.
- Paper: Joshi, Choi, Weld, Zettlemoyer. "TriviaQA: A Large Scale Distantly Supervised Challenge Dataset for Reading Comprehension." ACL 2017. arXiv:1705.03551.
- Licence: Apache-2.0. The upstream README (github.com/mandarjoshi90/triviaqa) states "The Apache 2.0 License applies to both the code and the data." The HF card's licence field reads "unknown", and the project page notes that the University of Washington does not own the copyright of the questions (they were collected from trivia and quiz-league websites; `question_source` is kept per row). Vendored with attribution.
- What is vendored: 48 rows, question and answer fields only (`question_id`, `question`, `question_source`, answer `value`, `aliases`, `normalized_aliases`, `type`). No evidence documents.
- `extract.py` is the reproducible sampler (seed 20261209): short answers (1-4 words, no comma), no time-relative wording, then seeded shuffle minus a hand-read `SKIP` list (ambiguous or under-aliased gold, reasons inline). The generator reads `sample.json` only.
- Known source noise: aliases come from Wikipedia redirects and can be broader than the question (e.g. JPEG-LS names under the band JLS). The generator drops aliases that appear in the question, parenthesised disambiguation titles and URL-escaped ones.
