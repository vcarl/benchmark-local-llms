# muse-glimmer-1.5-30b-llamacpp: Pre-release (draft)

> Muse-Glimmer-1.5-30B on llamacpp Q4_K, Apple M5 Max 128GB. Pass rate 90.2% ± 5.2 (95% CI). Possible ranks 1–8 of 43 models; clearly beats 35, clearly loses to 0. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Muse-Glimmer-1.5-30B (`meta-models/Muse-Glimmer-1.5-30B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12774 (171527522)
- Quant: Q4_K; temperature 1
- Config hash: `b9e25dad0086093f0ac96aaa28fe1207c9769299a3ce093d34d5e8228b795951` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `889aa282b0dbb20a0464f311fb8e81823b438955`, `e56f20b0e547cfa4469ada15c542e2b2b005a148`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-12-23T18:02:03.668Z – 2026-12-29T08:07:00.731Z

## Evidence: 2 runs, agree

- Run 1 · 2026-12-23 – 2026-12-24 · llama.cpp b12774 (171527522) · 90.1%
- Run 2 · 2026-12-28 – 2026-12-29 · llama.cpp b12774 (171527522) · 90.3%

Suites with the most changed answers:

- abstain: 60 → 58 of 78, 10 changed
- abstaincite: 19 → 17 of 48, 6 changed
- ifheld: 27 → 31 of 40, 6 changed
- effect-ts: 21 → 21 of 26, 2 changed
- stretch: 27 → 27 of 29, 2 changed

## Score
- Pass rate 90.2% ± 5.2 (95% CI)
- Items passed: 782.5/875 of the items run; core 88.0%, stretch 94.9%
- Possible ranks 1–8 of 43 models; clearly beats 35, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 67.5, abstained 11, thinking_truncated 9.5, loop 3.5, length_cutoff 0.5, no_answer 0.5

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2110411 total, 2412 per item
- Wall time: 71883 s total, 82.2 s per item
- Generation speed: 30.0 tok/s
- Peak memory: 25.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 59/78 | 75.6% | 128866 | 4499 | 30.6 | 18.4 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 18/48 | 37.5% | 97388 | 3201 | 30.6 | 17.5 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 13.5/15 | 90.0% ± 16.3 | 86380 | 3012 | 29.7 | 17.7 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 39669 | 1319 | 30.2 | 16.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 6.5/8 | 81.3% ± 31.1 | 194619 | 6713 | 29.1 | 17.2 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 12/12 | 100.0% ± 0.0 | 122990 | 4148 | 29.7 | 16.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 7320 | 240 | 30.9 | 15.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 18303 | 597 | 30.8 | 16.1 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 18777 | 619 | 30.9 | 16.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 21/26 | 80.8% ± 15.2 | 37296 | 1227 | 30.6 | 16.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 8003 | 266 | 31.0 | 15.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 25.5/26 | 98.1% ± 4.7 | 98197 | 3266 | 30.2 | 17.2 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 50.5/64 | 78.9% | 198338 | 6612 | 30.3 | 21.0 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 37855 | 1248 | 30.8 | 18.0 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 15895 | 519 | 30.8 | 16.0 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 29/40 | 72.5% ± 20.0 | 260170 | 8772 | 29.9 | 19.0 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 8757 | 513 | 28.9 | 17.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 3666 | 121 | 31.2 | 15.7 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 10/15 | 66.7% | 287402 | 9817 | 29.4 | 18.3 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 10938 | 358 | 30.9 | 15.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 27/29 | 93.1% ± 19.0 | 171348 | 5765 | 29.8 | 18.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 312.5/316 | 98.9% ± 1.6 | 212198 | 7534 | 30.6 | 25.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 13146 | 438 | 30.7 | 16.1 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 32895 | 1080 | 30.8 | 16.7 |

Closed-book: abstain knows it 70.8%, makes it up 10.0%; abstaincite knows it 10.4%, makes it up 35.4%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
