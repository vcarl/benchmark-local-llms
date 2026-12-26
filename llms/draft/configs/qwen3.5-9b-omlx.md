# qwen3.5-9b-omlx: Pre-release (draft)

> Qwen3.5-9B on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 72.8% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-9B (`mlx-community/Qwen3.5-9B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · chatTemplateKwargs default · weights 48a191093b2f
- Config hash: `c278ce2a0f3f2cc5f4c383481d01f0a8797517295648a66b82a84e12492676b1` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `48a191093b2f` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `6a9bf7cd7d1fee06dc674f5e76929ca2448d7436`, `6abaae7a35aa03b9005cbc89680d1e6ad87567c8`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-25T08:43:16.735Z – 2026-11-26T03:48:20.842Z

## Evidence: 1 run

- Run 1 · 2026-11-25 – 2026-11-26 · omlx 0.6.3 · 72.8% · 16 of 24 suites

## Score
- Partial pass rate 72.8% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 519/595 of the items run; core 80.2%, stretch 61.4%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): thinking_truncated 44, wrong 26, near_miss 5, loop 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 3575726 total, 6010 per item
- Wall time: 38890 s total, 65.4 s per item
- Generation speed: 93.8 tok/s
- Peak memory: 6.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 9/13 | 69.2% | 155142 | 1694 | 91.8 | 6.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 55819 | 579 | 96.8 | 6.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 4/12 | 33.3% | 302683 | 3314 | 91.4 | 6.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 33/35 | 94.3% ± 7.9 | 260879 | 3138 | 94.2 | 6.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 15/26 | 57.7% ± 20.4 | 308088 | 3249 | 95.0 | 6.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 52881 | 544 | 97.9 | 6.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 13/26 | 50.0% ± 36.7 | 634912 | 6942 | 91.6 | 6.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 34/36 | 94.4% | 186865 | 1936 | 97.2 | 6.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 71556 | 734 | 97.9 | 6.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 35858 | 499 | 87.7 | 6.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 9587 | 98 | 101.6 | 6.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 130632 | 1404 | 93.2 | 6.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 14/29 | 48.3% ± 51.5 | 685791 | 7424 | 92.5 | 6.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 306/316 | 96.8% ± 2.1 | 269642 | 2914 | 100.1 | 6.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 61428 | 627 | 98.7 | 6.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 21/26 | 80.8% ± 21.3 | 353963 | 3793 | 93.5 | 6.9 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
