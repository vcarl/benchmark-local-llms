# phi-4-mlx-8bit: Pre-release (draft)

> phi-4 on mlx 8bit, Apple M5 Max 128GB. Partial pass rate 53.9% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: phi-4 (`mlx-community/phi-4-8bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 8bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · t0.7
- Config hash: `d64665749bbe999a4defc3daf7ffa440d4066cf01276d080dc024998cc2f60b7` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-06-24T08:23:54.445Z – 2026-11-20T01:28:16.689Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-11-20 · mlx-lm 0.31.3 · 53.9% · 16 of 24 suites

## Score
- Partial pass rate 53.9% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 422/595 of the items run; core 65.4%, stretch 39.2%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 161, near_miss 6, no_answer 6

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 88643 total, 149 per item
- Wall time: 3275 s total, 5.5 s per item
- Generation speed: 29.6 tok/s
- Peak memory: 14.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 4/13 | 30.8% | 1508 | 57 | 26.5 | 14.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 590 | 20 | 30.0 | 14.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 7/12 | 58.3% | 4934 | 144 | 35.0 | 14.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 16/35 | 45.7% ± 30.3 | 5170 | 177 | 29.4 | 14.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 8/26 | 30.8% ± 19.0 | 824 | 29 | 28.0 | 14.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 1141 | 46 | 25.0 | 14.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 12/26 | 46.2% ± 17.4 | 12278 | 419 | 29.4 | 14.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 21/36 | 58.3% | 6354 | 196 | 33.9 | 14.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 6/12 | 50.0% | 2374 | 89 | 26.7 | 14.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 149 | 175 | 0.9 | 14.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 9/13 | 69.2% ± 29.0 | 785 | 25 | 33.5 | 14.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 691 | 29 | 23.7 | 14.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 2/29 | 6.9% ± 11.5 | 6830 | 206 | 33.9 | 14.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 276/316 | 87.3% ± 6.2 | 27206 | 1039 | 34.7 | 14.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 6/12 | 50.0% | 6208 | 237 | 26.2 | 14.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 21/26 | 80.8% ± 21.3 | 11601 | 388 | 30.0 | 14.8 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
