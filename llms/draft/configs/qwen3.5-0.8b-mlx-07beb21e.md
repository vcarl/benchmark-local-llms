# qwen3.5-0.8b-mlx: Pre-release (draft)

> Qwen3.5-0.8B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 0.2% over the 15 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-0.8B (`mlx-community/Qwen3.5-0.8B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · t0.7 · maxTokens 2048 · topP default · topK default · minP default · presencePenalty default · chatTemplateKwargs default · weights unknown
- Config hash: `07beb21eb50d1d71e830be3a0ea871b498f813ae40197444e9be77a51524634c` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-06-21T00:55:46.169Z – 2026-11-19T14:14:28.345Z

## Evidence: 1 run

- Run 1 · 2026-11-19 · mlx-lm 0.31.3 · 0.2% · 15 of 24 suites

## Score
- Partial pass rate 0.2% over the 15 of 24 suites run; not ranked until every suite is run
- Items passed: 3/583 of the items run; core 0.1%, stretch 0.4%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 15/24, items 583/875
- Failures (sample lines, mean per run): thinking_truncated 246, loop 241, no_answer 84, wrong 8, near_miss 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 683616 total, 1173 per item
- Wall time: 2080 s total, 3.6 s per item
- Generation speed: 489.7 tok/s
- Peak memory: 1.0 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 4096 | 38 | 398.4 | 0.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 0/10 | 0.0% ± 0.0 | 20480 | 43 | 474.6 | 1.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | not_run | — | — | — | — | — | — |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 1/35 | 2.9% ± 5.8 | 46632 | 122 | 481.8 | 1.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 0/26 | 0.0% ± 0.0 | 47820 | 104 | 460.9 | 1.0 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 0/12 | 0.0% | 4096 | 32 | 370.4 | 0.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 0/26 | 0.0% ± 0.0 | 36864 | 91 | 478.5 | 1.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 0/36 | 0.0% | 54030 | 131 | 528.6 | 0.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 0/12 | 0.0% | 6144 | 37 | 374.0 | 0.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 0/8 | 0.0% | 8192 | 59 | 278.4 | 0.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 0/13 | 0.0% ± 0.0 | 18432 | 45 | 535.3 | 0.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 6144 | 32 | 370.3 | 0.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 24576 | 95 | 479.9 | 0.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 2/316 | 0.6% ± 0.8 | 342622 | 1080 | 518.1 | 0.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 12288 | 59 | 369.2 | 0.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 0/26 | 0.0% ± 0.0 | 51200 | 113 | 468.8 | 1.0 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 0/4 |
