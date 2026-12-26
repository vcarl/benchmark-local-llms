# qwen3.5-2b-omlx: Pre-release (draft)

> Qwen3.5-2B on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 27.2% over the 15 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-2B (`mlx-community/Qwen3.5-2B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx · t0.7 · maxTokens 32768 · topP 0.8 · topK 20 · minP 0 · presencePenalty 1.5 · chatTemplateKwargs default · weights unknown
- Config hash: `1beb4473ef25a2c7ec4f2bf8b93b91cfc098e6140ae35f9a407088d87675c9c3` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `2212237`, `37f9f14`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-23T06:50:52.737Z – 2026-11-19T07:09:01.659Z

## Evidence: 1–2 runs, agree

- Run 1 · 2026-11-17 – 2026-11-19 · omlx 0.6.3 · 27.2% · 15 of 24 suites
- Run 2 · 2026-11-19 · omlx 0.6.3 · 15.4% · 2 of 24 suites

## Score
- Partial pass rate 27.2% over the 15 of 24 suites run; not ranked until every suite is run
- Items passed: 206/583 of the items run; core 33.1%, stretch 24.2%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 15/24, items 583/875
- Failures (sample lines, mean per run): wrong 308, near_miss 46, loop 19, no_answer 4

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 79757 total, 137 per item
- Wall time: 1176 s total, 2.0 s per item
- Generation speed: 245.3 tok/s
- Peak memory: 2.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 4070 | 64 | 266.3 | 2.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 596 | 3 | 189.3 | 2.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | not_run | — | — | — | — | — | — |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 12/35 | 34.3% ± 22.5 | 2049 | 58 | 179.9 | 2.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 5/26 | 19.2% ± 16.2 | 793 | 6 | 140.6 | 2.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 8/12 | 66.7% | 1351 | 8 | 161.9 | 2.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 5/26 | 19.2% ± 21.1 | 30259 | 387 | 263.4 | 2.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 4/36 | 11.1% | 2601 | 14 | 180.4 | 2.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 8/12 | 66.7% | 1141 | 7 | 166.5 | 2.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 33 | 23 | 1.4 | 2.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 4/13 | 30.8% ± 29.0 | 272 | 2 | 108.9 | 2.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 1/9 | 11.1% | 467 | 24 | 158.7 | 2.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 207 | 4 | 46.2 | 2.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 134/316 | 42.4% ± 9.1 | 25668 | 289 | 356.6 | 2.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 708 | 5 | 150.2 | 2.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 12/26 | 46.2% ± 14.3 | 9542 | 280 | 268.2 | 2.9 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
