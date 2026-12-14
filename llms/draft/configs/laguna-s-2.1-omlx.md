# laguna-s-2.1-omlx: Pre-release (draft)

> Laguna-S-2.1 on omlx oQ4e, Apple M5 Max 128GB. Pass rate 49.6% ± 9.4 (95% CI), rank 26 of 81, tier 6. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: Laguna-S-2.1 (`mlx-community/Laguna-S-2.1-oQ4e`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: oQ4e; temperature 1
- Config hash: `a04648276efdf08ff0b7f0e3da2baed2a0b89298e4db235909602201ca25e98e` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `60cac01449e205c0ce82239d9a5abfe32c9323cc`
- Samples per item: 1; submitters: local
- Executed: 2026-11-23T09:26:53.097Z – 2026-11-23T13:04:50.029Z

## Score
- Pass rate: 49.6% ± 9.4 (454/875 items); core 49.0%, stretch 53.2%
- Rank 26 of 81, tier 6 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines): wrong 91, no_answer 37, near_miss 12, thinking_truncated 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 756924 total, 1272 per item
- Wall time: 13190 s total, 22.2 s per item
- Generation speed: 60.9 tok/s
- Peak memory: 18.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | 0/78 | 0.0% | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | 0/48 | 0.0% | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | 0/15 | 0.0% ± 0.0 | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 66266 | 1114 | 59.6 | 18.1 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | 0/8 | 0.0% ± 0.0 | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | 0/12 | 0.0% ± 0.0 | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 429 | 9 | 77.6 | 18.1 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 8/12 | 66.7% | 74280 | 1189 | 62.8 | 18.1 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 29/35 | 82.9% ± 16.9 | 38787 | 618 | 63.7 | 18.1 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 19/26 | 73.1% ± 18.3 | 588 | 15 | 56.8 | 18.1 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1564 | 30 | 67.9 | 18.1 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 21/26 | 80.8% ± 15.4 | 204575 | 3397 | 60.4 | 18.1 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | 0/64 | 0.0% | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 22/36 | 61.1% | 4792 | 102 | 67.1 | 18.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 10/12 | 83.3% | 1646 | 29 | 69.0 | 18.1 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | 0/40 | 0.0% ± 0.0 | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 382 | 189 | 3.6 | 18.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 11/13 | 84.6% ± 22.7 | 6441 | 105 | 63.3 | 18.3 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | 0/15 | 0.0% | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 55966 | 906 | 62.1 | 18.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 13/29 | 44.8% ± 33.4 | 171081 | 2837 | 60.5 | 18.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 253/316 | 80.1% ± 5.4 | 33497 | 1069 | 65.1 | 18.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 7/12 | 58.3% | 2754 | 51 | 65.9 | 18.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 22/26 | 84.6% ± 17.7 | 93876 | 1529 | 61.8 | 18.5 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
