# nemochonk-nano-95b-a7b-llamacpp: Pre-release (draft)

> NemoChonk-Nano-95B-A7B-Preview on llamacpp MXFP4, Apple M5 Max 128GB. Pass rate 90.5% ± 3.7 (95% CI). Possible ranks 1–7 of 24 models; clearly beats 17, clearly loses to 0. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: NemoChonk-Nano-95B-A7B-Preview (`ggml-org/NemoChonk-Nano-95B-A7B-Preview-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b13665 (868803eb5)
- Quant: MXFP4; temperature 1
- Config hash: `cd0d57e4de7fbdbe68083996006208e67e7e968cf1e642eb4383420de6da8cff` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `889aa282b0dbb20a0464f311fb8e81823b438955`, `e56f20b0e547cfa4469ada15c542e2b2b005a148`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-12-24T22:02:02.749Z – 2026-12-25T20:14:25.813Z

## Evidence: 2 runs, agree

- Run 1 · 2026-12-24 – 2026-12-25 · llama.cpp b13665 (868803eb5) · 90.6%
- Run 2 · 2026-12-25 · llama.cpp b13665 (868803eb5) · 90.4%

Suites with the most changed answers:

- abstain: 56 → 55 of 78, 17 changed
- abstaincite: 33 → 34 of 48, 7 changed
- firsterror: 51 → 53 of 64, 4 changed
- toolcall: 314 → 314 of 316, 4 changed
- ifheld: 35 → 36 of 40, 3 changed

## Score
- Pass rate 90.5% ± 3.7 (95% CI)
- Items passed: 801/875 of the items run; core 89.1%, stretch 93.9%
- Possible ranks 1–7 of 24 models; clearly beats 17, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 57.5, abstained 8.5, thinking_truncated 7.5, loop 0.5

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1170358 total, 1338 per item
- Wall time: 19988 s total, 22.8 s per item
- Generation speed: 61.0 tok/s
- Peak memory: 58.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 55.5/78 | 71.2% | 86508 | 1403 | 62.4 | 58.1 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 33.5/48 | 69.8% | 36420 | 589 | 62.9 | 55.9 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 13.5/15 | 90.0% ± 16.3 | 60889 | 1062 | 60.7 | 53.5 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 12.5/13 | 96.2% | 16791 | 273 | 62.1 | 51.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 4/8 | 50.0% ± 38.7 | 189374 | 3184 | 59.9 | 52.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 12/12 | 100.0% ± 0.0 | 64532 | 1047 | 61.9 | 52.2 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9.5/10 | 95.0% ± 11.3 | 2551 | 42 | 63.0 | 51.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 9610 | 157 | 62.2 | 51.6 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 7754 | 131 | 62.9 | 53.7 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 22/26 | 84.6% ± 13.7 | 15972 | 259 | 62.8 | 53.1 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 2864 | 50 | 63.0 | 51.1 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 22.5/26 | 86.5% ± 20.6 | 54347 | 885 | 61.9 | 53.1 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 52/64 | 81.3% | 89134 | 1474 | 62.3 | 58.3 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 12260 | 205 | 62.9 | 53.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 4811 | 79 | 63.0 | 51.6 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 35.5/40 | 88.8% ± 9.0 | 137476 | 2358 | 60.7 | 55.5 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 1910 | 164 | 59.5 | 52.4 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 970 | 18 | 62.7 | 50.6 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 11/15 | 73.3% | 206876 | 3479 | 59.7 | 53.9 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 4913 | 81 | 63.0 | 51.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 28.5/29 | 98.3% ± 4.7 | 98046 | 1643 | 59.9 | 54.7 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 314/316 | 99.4% ± 1.0 | 49515 | 1126 | 62.7 | 58.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 4135 | 71 | 63.1 | 51.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 12707 | 209 | 62.8 | 52.8 |

Closed-book: abstain knows it 75.0%, makes it up 35.0%; abstaincite knows it 56.3%, makes it up 16.7%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
