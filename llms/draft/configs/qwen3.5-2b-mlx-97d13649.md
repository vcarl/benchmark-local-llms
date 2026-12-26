# qwen3.5-2b-mlx: Pre-release (draft)

> Qwen3.5-2B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 8.1% over the 15 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-2B (`mlx-community/Qwen3.5-2B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · t0.7 · maxTokens 2048 · topP default · topK default · minP default · presencePenalty default · chatTemplateKwargs default · weights unknown
- Config hash: `97d13649df2f50d8bd8849e709298f727d735d7944d21720bb78ab97c2d2183d` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-06-21T01:01:09.775Z – 2026-11-19T16:25:17.908Z

## Evidence: 1 run

- Run 1 · 2026-11-19 · mlx-lm 0.31.3 · 8.1% · 15 of 24 suites

## Score
- Partial pass rate 8.1% over the 15 of 24 suites run; not ranked until every suite is run
- Items passed: 74/583 of the items run; core 14.2%, stretch 1.0%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 15/24, items 583/875
- Failures (sample lines, mean per run): thinking_truncated 226, loop 173, no_answer 83, wrong 20, near_miss 6, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 678805 total, 1164 per item
- Wall time: 3031 s total, 5.2 s per item
- Generation speed: 303.4 tok/s
- Peak memory: 1.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 6144 | 82 | 254.0 | 1.6 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 0/10 | 0.0% ± 0.0 | 20480 | 71 | 289.6 | 1.6 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | not_run | — | — | — | — | — | — |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 0/35 | 0.0% ± 0.0 | 53248 | 218 | 297.7 | 1.6 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 2/26 | 7.7% ± 11.0 | 47306 | 165 | 287.4 | 1.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 1/12 | 8.3% | 14613 | 72 | 247.6 | 1.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 0/26 | 0.0% ± 0.0 | 38912 | 162 | 291.2 | 1.6 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 3/36 | 8.3% | 54858 | 199 | 332.6 | 1.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 0/12 | 0.0% | 10240 | 68 | 250.9 | 1.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 1/8 | 12.5% | 10577 | 89 | 164.9 | 1.5 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 6/13 | 46.2% ± 31.4 | 13582 | 51 | 335.7 | 1.5 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 8192 | 62 | 249.5 | 1.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 28672 | 149 | 305.0 | 1.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 56/316 | 17.7% ± 6.5 | 308363 | 1401 | 329.1 | 1.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 3/12 | 25.0% | 17433 | 74 | 247.1 | 1.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 2/26 | 7.7% ± 18.5 | 46185 | 170 | 285.9 | 1.6 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 0/4 |
