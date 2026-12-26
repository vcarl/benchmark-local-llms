# qwen3.6-35b-a3b-mlx: Pre-release (draft)

> Qwen3.6-35B-A3B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 70.0% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.6-35B-A3B (`mlx-community/Qwen3.6-35B-A3B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime mlx · t1 · maxTokens 32768 · topP 0.95 · topK 20 · minP 0 · presencePenalty 1.5 · chatTemplateKwargs {"enable_thinking":true} · weights 8d52271ea750
- Config hash: `26a53827e52e78f4c5020bfe8ebff2bcfc10c450bdc759c6d327965b2892484b` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `8d52271ea750` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `a11a8b3`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T03:45:59.915Z – 2026-11-20T07:22:50.029Z

## Evidence: 1 run

- Run 1 · 2026-11-20 · mlx-lm 0.31.3 · 70.0% · 16 of 24 suites

## Score
- Partial pass rate 70.0% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 510/595 of the items run; core 74.5%, stretch 66.1%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): loop 57, wrong 23, thinking_truncated 5

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 855553 total, 1438 per item
- Wall time: 11273 s total, 18.9 s per item
- Generation speed: 127.3 tok/s
- Peak memory: 18.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 33702 | 337 | 129.9 | 18.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 10230 | 111 | 132.3 | 18.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 58872 | 458 | 129.4 | 18.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 34/35 | 97.1% ± 6.0 | 62431 | 517 | 131.4 | 18.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 13/26 | 50.0% ± 20.6 | 18403 | 382 | 132.3 | 18.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 20418 | 158 | 131.9 | 18.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 16/26 | 61.5% ± 27.5 | 104485 | 1591 | 125.0 | 18.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 27/36 | 75.0% | 58771 | 977 | 130.9 | 18.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 10/12 | 83.3% | 17614 | 174 | 132.4 | 18.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 7/8 | 87.5% | 6537 | 100 | 118.8 | 18.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 7805 | 63 | 133.6 | 18.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 32768 | 980 | 116.8 | 18.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 11/29 | 37.9% ± 48.8 | 133152 | 2361 | 122.6 | 18.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 308/316 | 97.5% ± 2.7 | 131785 | 1289 | 131.3 | 18.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 9/12 | 75.0% | 66819 | 672 | 122.9 | 18.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 19/26 | 73.1% ± 34.7 | 91761 | 1102 | 128.4 | 18.9 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
