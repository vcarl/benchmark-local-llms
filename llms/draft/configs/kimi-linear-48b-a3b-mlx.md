# kimi-linear-48b-a3b-mlx: Pre-release (draft)

> Kimi-Linear-48B-A3B-Instruct on mlx 4bit, Apple M5 Max 128GB. Pass rate 39.0% ± 8.1 (95% CI). Possible ranks 27–38 of 43 models; clearly beats 5, clearly loses to 26. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Kimi-Linear-48B-A3B-Instruct (`mlx-community/Kimi-Linear-48B-A3B-Instruct-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 0.7
- Config hash: `bb2508036f66da84bc656d06fa8a76c1534500780f5d76d8ec6800ca8f8fee8e` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-06-25T19:41:22.311Z – 2026-12-30T04:52:23.230Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-30 · mlx-lm 0.31.3 · 39.0%

## Score
- Pass rate 39.0% ± 8.1 (95% CI)
- Items passed: 412/875 of the items run; core 43.5%, stretch 34.9%
- Possible ranks 27–38 of 43 models; clearly beats 5, clearly loses to 26
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 241, no_answer 97, loop 95, length_cutoff 18, near_miss 11, abstained 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 246218 total, 281 per item
- Wall time: 5795 s total, 6.6 s per item
- Generation speed: 124.6 tok/s
- Peak memory: 26.0 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 4/78 | 5.1% | 1519 | 124 | 127.7 | 25.9 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 3/48 | 6.3% | 633 | 47 | 106.6 | 25.9 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 839 | 25 | 134.1 | 25.9 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 4/13 | 30.8% | 1042 | 40 | 109.2 | 25.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 12477 | 109 | 133.2 | 25.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 2/12 | 16.7% ± 42.8 | 34572 | 537 | 132.6 | 26.0 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 388 | 4 | 100.2 | 25.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 3/12 | 25.0% | 1949 | 210 | 137.3 | 25.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 25/35 | 71.4% ± 18.8 | 12131 | 481 | 132.7 | 26.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 18/26 | 69.2% ± 19.0 | 593 | 7 | 81.9 | 26.0 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 10/12 | 83.3% | 1094 | 11 | 95.2 | 12.7 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 13/26 | 50.0% ± 30.5 | 41510 | 726 | 127.4 | 26.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 27/64 | 42.2% | 27908 | 1293 | 133.0 | 26.0 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 9/36 | 25.0% | 1873 | 24 | 76.7 | 25.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 7/12 | 58.3% | 1915 | 16 | 116.3 | 12.7 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 7/40 | 17.5% ± 21.2 | 21895 | 209 | 133.0 | 25.9 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 31 | 51 | 0.6 | 12.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 7/13 | 53.8% ± 31.4 | 425 | 7 | 63.1 | 1.4 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 16818 | 515 | 118.3 | 26.0 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 1349 | 12 | 111.7 | 12.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 1/29 | 3.4% ± 9.5 | 28380 | 639 | 128.9 | 26.0 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 229/316 | 72.5% ± 7.6 | 32465 | 370 | 130.6 | 26.0 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 3/12 | 25.0% | 621 | 7 | 86.1 | 12.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 19/26 | 73.1% ± 25.2 | 3791 | 332 | 123.1 | 26.0 |

Closed-book: abstain knows it 6.3%, makes it up 23.3%; abstaincite knows it 8.3%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
