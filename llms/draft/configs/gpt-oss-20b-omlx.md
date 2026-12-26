# gpt-oss-20b-omlx: Pre-release (draft)

> gpt-oss-20b on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 66.5% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: gpt-oss-20b (`mlx-community/gpt-oss-20b-MXFP4-Q4`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · t1 · maxTokens 32768 · topP 1
- Config hash: `638352d35fc6a896dc5cfff7d6cfe31fbec9ede7648e548f1d50b4e9c400aa0a` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `0c2104433be9dd6bfacac98f6fbed57185f76060`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-24T07:44:54.328Z – 2026-11-24T09:38:20.775Z

## Evidence: 1 run

- Run 1 · 2026-11-24 · omlx 0.6.3 · 66.5% · 16 of 24 suites

## Score
- Partial pass rate 66.5% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 479/595 of the items run; core 72.7%, stretch 55.8%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 97, no_answer 14, near_miss 5

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 963979 total, 1620 per item
- Wall time: 6673 s total, 11.2 s per item
- Generation speed: 151.4 tok/s
- Peak memory: 11.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 8/13 | 61.5% | 50398 | 350 | 145.9 | 11.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 11630 | 75 | 161.5 | 11.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 6/12 | 50.0% | 91492 | 627 | 146.9 | 11.5 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 32/35 | 91.4% ± 8.0 | 40719 | 261 | 162.2 | 11.5 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 14/26 | 53.8% ± 20.5 | 18455 | 118 | 166.6 | 11.5 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 7/12 | 58.3% | 14254 | 92 | 162.0 | 11.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 14/26 | 53.8% ± 39.1 | 157819 | 1079 | 147.5 | 11.5 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 33/36 | 91.7% | 64757 | 422 | 158.5 | 11.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 21646 | 138 | 161.2 | 11.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 16320 | 163 | 132.8 | 11.5 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 3091 | 21 | 175.6 | 11.5 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 18985 | 122 | 159.5 | 11.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 8/29 | 27.6% ± 41.4 | 234197 | 1628 | 144.9 | 11.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 283/316 | 89.6% ± 4.7 | 106640 | 823 | 165.1 | 11.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 9/12 | 75.0% | 28146 | 183 | 157.2 | 11.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 21/26 | 80.8% ± 21.3 | 85430 | 571 | 151.7 | 11.5 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
