# qwen3.5-0.8b-mlx: Pre-release (draft)

> Qwen3.5-0.8B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 12.2% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-0.8B (`mlx-community/Qwen3.5-0.8B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime mlx · t1 · maxTokens 32768 · topP 1 · topK 20 · minP 0 · presencePenalty 2 · chatTemplateKwargs {"enable_thinking":false} · weights 824b658b5593
- Config hash: `254c027062cfee910524d01a71a04e7bcb871608e35cbe0463f90b47aa461757` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `824b658b5593` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `a11a8b3`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T02:39:33.622Z – 2026-11-20T02:52:32.725Z

## Evidence: 1 run

- Run 1 · 2026-11-20 · mlx-lm 0.31.3 · 12.2% · 16 of 24 suites

## Score
- Partial pass rate 12.2% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 95/595 of the items run; core 12.4%, stretch 16.6%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 465, loop 26, no_answer 6, length_cutoff 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 111849 total, 188 per item
- Wall time: 511 s total, 0.9 s per item
- Generation speed: 328.8 tok/s
- Peak memory: 0.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 529 | 11 | 469.7 | 0.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 5/10 | 50.0% ± 37.7 | 457 | 2 | 524.8 | 0.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 0/12 | 0.0% | 34486 | 109 | 396.4 | 0.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 6/35 | 17.1% ± 14.5 | 1125 | 13 | 474.6 | 0.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 1/26 | 3.8% ± 7.9 | 33296 | 88 | 393.1 | 0.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 1/12 | 8.3% | 1212 | 4 | 509.6 | 0.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 4/26 | 15.4% ± 18.8 | 1628 | 47 | 415.7 | 0.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 0/36 | 0.0% | 2166 | 9 | 511.7 | 0.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 1/12 | 8.3% | 731 | 11 | 522.4 | 0.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 39 | 13 | 6.3 | 0.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 0/13 | 0.0% ± 0.0 | 517 | 5 | 476.1 | 0.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 32944 | 86 | 391.5 | 0.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 164 | 4 | 317.7 | 0.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 64/316 | 20.3% ± 9.1 | 923 | 58 | 16.4 | 0.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 464 | 2 | 514.3 | 0.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 9/26 | 34.6% ± 21.3 | 1168 | 49 | 370.1 | 0.9 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 2/4 |
