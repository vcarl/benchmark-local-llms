# qwen3-coder-30b-a3b-omlx: Pre-release (draft)

> Qwen3-Coder-30B-A3B-Instruct on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 47.1% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3-Coder-30B-A3B-Instruct (`mlx-community/Qwen3-Coder-30B-A3B-Instruct-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx · topP 0.8 · topK 20 · repetitionPenalty 1.05 · weights 38089644afcb
- Config hash: `d5036163585db6dde2324b04da62f4791bbd762500e8a74fd9c04cb2a2b2bac7` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `38089644afcb` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T01:38:04.619Z – 2026-11-20T00:28:32.098Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-11-20 · omlx 0.6.3 · 47.1% · 16 of 24 suites

## Score
- Partial pass rate 47.1% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 330/595 of the items run; core 54.7%, stretch 37.0%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 195, no_answer 52, length_cutoff 7, near_miss 7, loop 4

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 203852 total, 343 per item
- Wall time: 2087 s total, 3.5 s per item
- Generation speed: 114.7 tok/s
- Peak memory: 16.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 6313 | 51 | 123.0 | 16.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 570 | 6 | 99.3 | 16.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 3/12 | 25.0% | 11571 | 94 | 127.1 | 16.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 27/35 | 77.1% ± 10.1 | 42174 | 416 | 119.4 | 16.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 16/26 | 61.5% ± 20.0 | 603 | 9 | 70.5 | 16.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 1120 | 11 | 101.7 | 16.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 10/26 | 38.5% ± 19.0 | 54688 | 476 | 115.3 | 16.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 11/36 | 30.6% | 2065 | 24 | 85.8 | 16.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 6/12 | 50.0% | 1361 | 81 | 115.0 | 16.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 2019 | 86 | 23.3 | 16.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 10/13 | 76.9% ± 26.5 | 1311 | 12 | 112.7 | 16.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 671 | 7 | 99.2 | 16.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 18230 | 155 | 117.9 | 16.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 197/316 | 62.3% ± 8.6 | 20145 | 264 | 147.3 | 16.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 2/12 | 16.7% | 609 | 8 | 79.4 | 16.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 14/26 | 53.8% ± 30.3 | 40402 | 387 | 118.1 | 16.9 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
