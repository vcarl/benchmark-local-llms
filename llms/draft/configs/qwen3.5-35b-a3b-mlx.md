# qwen3.5-35b-a3b-mlx: Pre-release (draft)

> Qwen3.5-35B-A3B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 54.5% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-35B-A3B (`mlx-community/Qwen3.5-35B-A3B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime mlx · chatTemplateKwargs {"enable_thinking":true}
- Config hash: `a54a819bfd0ccb1f835ee05683c19bd92c04aa13d13669780af829598b24a7bd` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `a11a8b3`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T07:24:50.378Z – 2026-11-20T10:51:22.836Z

## Evidence: 1 run

- Run 1 · 2026-11-20 · mlx-lm 0.31.3 · 54.5% · 16 of 24 suites

## Score
- Partial pass rate 54.5% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 468/595 of the items run; core 61.0%, stretch 46.5%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): loop 99, wrong 19, thinking_truncated 8, near_miss 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 705067 total, 1185 per item
- Wall time: 11336 s total, 19.1 s per item
- Generation speed: 128.3 tok/s
- Peak memory: 18.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 10/13 | 76.9% | 23024 | 260 | 131.7 | 18.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 9871 | 445 | 135.2 | 18.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 8/12 | 66.7% | 35968 | 452 | 133.6 | 18.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 29/35 | 82.9% ± 25.4 | 34645 | 626 | 135.7 | 18.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 2/26 | 7.7% ± 11.0 | 209453 | 2237 | 120.3 | 18.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 10/12 | 83.3% | 29265 | 221 | 134.7 | 18.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 6/26 | 23.1% ± 26.1 | 45610 | 1451 | 123.4 | 18.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 34/36 | 94.4% | 97170 | 825 | 133.8 | 18.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 6/12 | 50.0% | 19141 | 359 | 133.6 | 18.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 3181 | 143 | 118.5 | 18.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 8662 | 68 | 137.0 | 18.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 1/9 | 11.1% | 35665 | 603 | 120.6 | 18.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 6/29 | 20.7% ± 37.6 | 15674 | 1574 | 133.9 | 18.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 306/316 | 96.8% ± 2.3 | 82075 | 775 | 134.7 | 18.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 33741 | 256 | 133.6 | 18.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 13/26 | 50.0% ± 37.0 | 21922 | 1041 | 134.9 | 18.9 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
