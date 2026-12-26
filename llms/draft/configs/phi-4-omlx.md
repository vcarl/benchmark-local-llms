# phi-4-omlx: Pre-release (draft)

> phi-4 on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 51.2% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: phi-4 (`mlx-community/phi-4-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 0
- Variant (what sets it apart from the model's other rows): runtime omlx · t0
- Config hash: `b6389db92104b687d4953327792e0e7f1485563e160395adf800e1871420c9e4` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `3118b7b44ba9ef5056f99339e4d1bd2628bd791d`, `37f9f14`, `b71ff506680ace7cc6ad8e122366d3fd7ab24318`, `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T03:59:41.705Z – 2026-11-27T07:03:36.160Z

## Evidence: 1–2 runs, agree

- Run 1 · 2026-11-19 – 2026-11-26 · omlx 0.6.3 · 51.2% · 16 of 24 suites
- Run 2 · 2026-11-27 · omlx 0.6.3 · 37.5% · 1 of 24 suites

## Score
- Partial pass rate 51.2% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 423/595 of the items run; core 64.8%, stretch 30.8%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 160, near_miss 6, context_exceeded 2, execution_error 2, no_answer 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 95226 total, 160 per item
- Wall time: 1966 s total, 3.3 s per item
- Generation speed: 56.2 tok/s
- Peak memory: 8.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 3/13 | 23.1% | 2449 | 57 | 43.2 | 8.4 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 542 | 10 | 53.5 | 8.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 6/12 | 50.0% | 4550 | 75 | 63.1 | 8.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 17/35 | 48.6% ± 17.9 | 5604 | 99 | 56.8 | 8.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 9/26 | 34.6% ± 19.6 | 837 | 17 | 49.9 | 8.4 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 10/12 | 83.3% | 1129 | 30 | 38.1 | 8.4 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 11/26 | 42.3% ± 15.9 | 12020 | 210 | 57.7 | 8.5 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 20/36 | 55.6% | 6004 | 113 | 53.3 | 8.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 7/12 | 58.3% | 2548 | 59 | 43.3 | 8.4 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 3/8 | 37.5% | 97 | 19 | 9.7 | 8.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 10/13 | 76.9% ± 26.5 | 753 | 14 | 54.8 | 8.4 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 612 | 18 | 34.7 | 8.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 3/29 | 10.3% ± 18.8 | 6445 | 112 | 57.5 | 8.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 283/316 | 89.6% ± 5.1 | 34341 | 797 | 63.5 | 8.6 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 7/12 | 58.3% | 6013 | 142 | 42.5 | 8.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 18/26 | 69.2% ± 26.1 | 11282 | 196 | 57.8 | 8.6 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
