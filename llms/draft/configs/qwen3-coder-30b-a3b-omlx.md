# qwen3-coder-30b-a3b-omlx: Pre-release (draft)

> Qwen3-Coder-30B-A3B-Instruct on omlx 4bit, Apple M5 Max 128GB. Pass rate 39.6% ± 7.1 (95% CI). Possible ranks 27–37 of 43 models; clearly beats 6, clearly loses to 26. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3-Coder-30B-A3B-Instruct (`mlx-community/Qwen3-Coder-30B-A3B-Instruct-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx · topP 0.8 · topK 20 · repetitionPenalty 1.05 · weights 38089644afcb
- Config hash: `d5036163585db6dde2324b04da62f4791bbd762500e8a74fd9c04cb2a2b2bac7` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `38089644afcb` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T01:38:04.619Z – 2026-12-29T21:10:39.161Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 39.6%

## Score
- Pass rate 39.6% ± 7.1 (95% CI)
- Items passed: 438/875 of the items run; core 46.1%, stretch 29.6%
- Possible ranks 27–37 of 43 models; clearly beats 6, clearly loses to 26
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 318, no_answer 52, abstained 21, loop 19, length_cutoff 18, near_miss 9

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 464428 total, 531 per item
- Wall time: 4770 s total, 5.5 s per item
- Generation speed: 117.8 tok/s
- Peak memory: 16.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 40/78 | 51.3% | 5100 | 48 | 138.7 | 16.5 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 25/48 | 52.1% | 2401 | 20 | 137.3 | 16.5 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 1/15 | 6.7% ± 15.6 | 940 | 25 | 117.5 | 16.5 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 6313 | 51 | 123.0 | 16.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 20266 | 181 | 115.2 | 16.6 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 40075 | 412 | 113.2 | 16.6 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 570 | 6 | 99.3 | 16.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 3/12 | 25.0% | 11571 | 94 | 127.1 | 16.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 27/35 | 77.1% ± 10.1 | 42174 | 416 | 119.4 | 16.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 16/26 | 61.5% ± 20.0 | 603 | 9 | 70.5 | 16.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 1120 | 11 | 101.7 | 16.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 10/26 | 38.5% ± 19.0 | 54688 | 476 | 115.3 | 16.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 36/64 | 56.3% | 150482 | 1486 | 120.2 | 16.9 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 11/36 | 30.6% | 2065 | 24 | 85.8 | 16.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 6/12 | 50.0% | 1361 | 81 | 115.0 | 16.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 6/40 | 15.0% ± 15.7 | 21365 | 314 | 131.0 | 16.6 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 2019 | 86 | 23.3 | 16.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 10/13 | 76.9% ± 26.5 | 1311 | 12 | 112.7 | 16.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 19947 | 197 | 125.6 | 16.6 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 671 | 7 | 99.2 | 16.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 18230 | 155 | 117.9 | 16.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 197/316 | 62.3% ± 8.6 | 20145 | 264 | 147.3 | 16.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 2/12 | 16.7% | 609 | 8 | 79.4 | 16.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 14/26 | 53.8% ± 30.3 | 40402 | 387 | 118.1 | 16.9 |

Closed-book: abstain knows it 50.0%, makes it up 46.7%; abstaincite knows it 8.3%, makes it up 4.2%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
