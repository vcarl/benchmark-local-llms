# gemma-4-e4b-omlx: Pre-release (draft)

> gemma-4-e4b-it on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 43.1% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: gemma-4-e4b-it (`mlx-community/gemma-4-e4b-it-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 1
- Config hash: `9ca9f55e893a1533de81a6dbe34c9250589fcd0d188dc0a4a0e9893a86a2de47` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-23T12:28:44.605Z – 2026-11-20T00:26:37.925Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-11-20 · omlx 0.6.3 · 43.1% · 16 of 24 suites

## Score
- Partial pass rate 43.1% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 379/595 of the items run; core 51.0%, stretch 34.6%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 199, no_answer 14, near_miss 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 104674 total, 176 per item
- Wall time: 1039 s total, 1.7 s per item
- Generation speed: 112.5 tok/s
- Peak memory: 6.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 3/13 | 23.1% | 2333 | 23 | 103.4 | 6.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 442 | 5 | 90.8 | 6.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 6/12 | 50.0% | 9269 | 75 | 129.0 | 6.6 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 14/35 | 40.0% ± 26.6 | 5643 | 51 | 111.2 | 6.6 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 10/26 | 38.5% ± 20.0 | 576 | 8 | 69.5 | 6.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1395 | 16 | 85.0 | 6.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 9/26 | 34.6% ± 23.7 | 23169 | 195 | 119.2 | 6.6 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 9/36 | 25.0% | 2368 | 27 | 86.8 | 6.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 9/12 | 75.0% | 1339 | 14 | 93.6 | 6.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 51 | 35 | 1.5 | 6.6 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 8/13 | 61.5% ± 30.6 | 2770 | 24 | 116.3 | 6.5 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 2/9 | 22.2% | 523 | 7 | 75.5 | 6.6 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 10566 | 93 | 113.3 | 6.6 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 263/316 | 83.2% ± 5.8 | 23352 | 284 | 129.2 | 6.6 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 3/12 | 25.0% | 741 | 10 | 76.9 | 6.6 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 18/26 | 69.2% ± 24.7 | 20137 | 171 | 118.2 | 6.6 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
