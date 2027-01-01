# qwen2.5-32b-omlx: Pre-release (draft)

> Qwen2.5-32B-Instruct on omlx 4bit, Apple M5 Max 128GB. Pass rate 44.1% ± 7.4 (95% CI). Possible ranks 27–36 of 43 models; clearly beats 7, clearly loses to 26. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen2.5-32B-Instruct (`mlx-community/Qwen2.5-32B-Instruct-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx · topP 0.8 · topK 20 · repetitionPenalty 1.05
- Config hash: `152864c64d939a5de0cab1b2f590792df2ae8f6cce99306d893127c447a39d2b` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T05:30:34.829Z – 2026-12-29T23:10:42.942Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 44.1%

## Score
- Pass rate 44.1% ± 7.4 (95% CI)
- Items passed: 551/875 of the items run; core 51.0%, stretch 35.5%
- Possible ranks 27–36 of 43 models; clearly beats 7, clearly loses to 26
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 269, abstained 24, no_answer 21, near_miss 10

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 106436 total, 122 per item
- Wall time: 5345 s total, 6.1 s per item
- Generation speed: 23.1 tok/s
- Peak memory: 18.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 38/78 | 48.7% | 608 | 38 | 22.6 | 17.7 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 29/48 | 60.4% | 328 | 21 | 23.8 | 17.7 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 925 | 132 | 25.7 | 18.5 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 7/13 | 53.8% | 2179 | 118 | 18.4 | 18.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 14029 | 556 | 26.7 | 18.0 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 3492 | 132 | 27.6 | 17.8 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 6/10 | 60.0% ± 36.9 | 391 | 17 | 23.1 | 18.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 4/12 | 33.3% | 5391 | 196 | 28.2 | 18.1 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 18/35 | 51.4% ± 29.1 | 1173 | 55 | 21.1 | 18.1 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 12/26 | 46.2% ± 20.5 | 483 | 24 | 19.9 | 18.1 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1187 | 98 | 12.1 | 18.1 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 11/26 | 42.3% ± 28.6 | 9249 | 365 | 25.3 | 18.2 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 38/64 | 59.4% | 8705 | 373 | 27.6 | 18.0 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 18/36 | 50.0% | 2093 | 98 | 28.7 | 18.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 10/12 | 83.3% | 1376 | 80 | 17.3 | 18.1 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 15/40 | 37.5% ± 31.2 | 10927 | 398 | 28.0 | 17.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 32 | 426 | 0.1 | 18.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 10/13 | 76.9% ± 26.5 | 555 | 23 | 25.6 | 18.1 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 1/15 | 6.7% | 14557 | 559 | 27.3 | 18.2 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 509 | 37 | 13.9 | 18.2 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 2/29 | 6.9% ± 11.5 | 151 | 19 | 15.2 | 18.2 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 287/316 | 90.8% ± 5.6 | 17937 | 1153 | 26.0 | 18.3 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 3/12 | 25.0% | 595 | 48 | 12.4 | 18.2 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 18/26 | 69.2% ± 29.5 | 9564 | 377 | 25.4 | 18.3 |

Closed-book: abstain knows it 60.4%, makes it up 20.0%; abstaincite knows it 20.8%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
