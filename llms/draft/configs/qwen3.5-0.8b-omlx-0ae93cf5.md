# qwen3.5-0.8b-omlx: Pre-release (draft)

> Qwen3.5-0.8B on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 10.9% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-0.8B (`mlx-community/Qwen3.5-0.8B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · t1 · maxTokens 32768 · topP 1 · topK 20 · minP 0 · presencePenalty 2 · chatTemplateKwargs default · weights 824b658b5593
- Config hash: `0ae93cf56cc4a61a4ec8e2a4b0be71eabb42ccb5d7964ab071fb20773dc579f5` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `824b658b5593` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T02:03:31.856Z – 2026-11-20T02:39:00.462Z

## Evidence: 1 run

- Run 1 · 2026-11-20 · omlx 0.6.3 · 10.9% · 16 of 24 suites

## Score
- Partial pass rate 10.9% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 89/595 of the items run; core 10.0%, stretch 13.8%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 430, no_answer 43, loop 26, near_miss 5, length_cutoff 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 339081 total, 570 per item
- Wall time: 1880 s total, 3.2 s per item
- Generation speed: 385.9 tok/s
- Peak memory: 1.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 1/13 | 7.7% | 1343 | 58 | 261.6 | 1.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 4/10 | 40.0% ± 36.9 | 364 | 2 | 325.4 | 1.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 0/12 | 0.0% | 36835 | 300 | 427.3 | 1.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 7/35 | 20.0% ± 16.1 | 14845 | 38 | 400.9 | 1.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 1/26 | 3.8% ± 7.9 | 924 | 5 | 258.6 | 1.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 0/12 | 0.0% | 1285 | 4 | 804.0 | 1.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 4/26 | 15.4% ± 17.0 | 90290 | 525 | 390.5 | 1.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 1/36 | 2.8% | 2699 | 46 | 412.5 | 1.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 2/12 | 16.7% | 1105 | 4 | 751.7 | 1.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 2/8 | 25.0% | 70 | 10 | 8.5 | 1.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 1/13 | 7.7% ± 16.8 | 22214 | 55 | 407.2 | 1.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 520 | 30 | 267.2 | 1.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 147 | 49 | 37.9 | 1.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 59/316 | 18.7% ± 5.1 | 24497 | 188 | 324.3 | 1.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 476 | 32 | 307.5 | 1.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 7/26 | 26.9% ± 11.0 | 141467 | 533 | 394.0 | 1.8 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 1/4 |
