# magistral-small-2509-omlx: Pre-release (draft)

> Magistral-Small-2509 on omlx 4bit, Apple M5 Max 128GB. Pass rate 35.9% ± 7.9 (95% CI), rank 43 of 81, tier 8. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: Magistral-Small-2509 (`lmstudio-community/Magistral-Small-2509-MLX-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx
- Config hash: `2f77a85eae1dd2e18216de0efbdd97a15d5128a96c888d273fc089989eaa93fd` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`
- Samples per item: 1; submitters: local
- Executed: 2026-10-27T06:58:49.663Z – 2026-11-20T01:13:04.342Z

## Score
- Pass rate: 35.9% ± 7.9 (418/875 items); core 38.6%, stretch 35.4%
- Rank 43 of 81, tier 8 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines): wrong 166, near_miss 10, no_answer 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 79058 total, 133 per item
- Wall time: 2788 s total, 4.7 s per item
- Generation speed: 32.7 tok/s
- Peak memory: 14.3 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | 0/78 | 0.0% | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | 0/48 | 0.0% | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | 0/15 | 0.0% ± 0.0 | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 4/13 | 30.8% | 1722 | 62 | 27.8 | 14.1 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | 0/8 | 0.0% ± 0.0 | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | 0/12 | 0.0% ± 0.0 | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 467 | 14 | 34.2 | 14.1 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 5/12 | 41.7% | 5925 | 149 | 40.8 | 14.2 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 21/35 | 60.0% ± 11.6 | 5950 | 158 | 38.8 | 14.1 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 12/26 | 46.2% ± 20.5 | 583 | 20 | 29.7 | 14.1 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1251 | 58 | 21.7 | 14.2 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 11/26 | 42.3% ± 24.0 | 17718 | 476 | 37.4 | 14.2 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | 0/64 | 0.0% | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 15/36 | 41.7% | 2180 | 69 | 43.3 | 14.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 8/12 | 66.7% | 1507 | 57 | 26.6 | 14.2 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | 0/40 | 0.0% ± 0.0 | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 47 | 287 | 0.2 | 14.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 9/13 | 69.2% ± 29.0 | 687 | 20 | 39.5 | 14.2 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | 0/15 | 0.0% | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 533 | 25 | 21.1 | 14.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 5/29 | 17.2% ± 20.5 | 7694 | 206 | 38.4 | 14.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 276/316 | 87.3% ± 5.6 | 20779 | 853 | 40.0 | 14.2 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 1/12 | 8.3% | 758 | 37 | 20.4 | 14.3 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 18/26 | 69.2% ± 29.5 | 11257 | 300 | 37.7 | 14.2 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
