# spark-x2.6-1.7b-llamacpp: Pre-release (draft)

> Spark-X2.6-1.7B on llamacpp Q8_0, Apple M5 Max 128GB. Pass rate 49.0% ± 8.1 (95% CI). Possible ranks 22–24 of 24 models; clearly beats 0, clearly loses to 21. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Spark-X2.6-1.7B (`XHToken/Spark-X2.6-1.7B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q8_0; temperature 1
- Config hash: `5c7debcec40af2d5a5796781c8781d7666b99e2c23d2b0bee7bf55ea6f6df8ba` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `80326c1e6ec206b9a7eeda92fc921c6a4dc8c587`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-22T20:51:10.371Z – 2026-12-11T08:16:13.289Z

## Evidence: 1 run

- Run 1 · 2026-11-22 – 2026-12-11 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 49.0%

## Score
- Pass rate 49.0% ± 8.1 (95% CI)
- Items passed: 497/875 of the items run; core 48.9%, stretch 51.8%
- Possible ranks 22–24 of 24 models; clearly beats 0, clearly loses to 21
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 282, thinking_truncated 60, near_miss 13, no_answer 13, loop 10

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 4226034 total, 4830 per item
- Wall time: 30241 s total, 34.6 s per item
- Generation speed: 145.4 tok/s
- Peak memory: 21.2 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 9/78 | 11.5% | 161072 | 1342 | 147.4 | 12.0 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 1/48 | 2.1% | 129302 | 911 | 149.1 | 13.9 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 1/15 | 6.7% ± 15.6 | 278043 | 1963 | 142.3 | 15.0 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 187939 | 1298 | 144.8 | 10.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 257482 | 1830 | 141.0 | 13.3 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 2/12 | 16.7% ± 42.8 | 253975 | 2011 | 137.4 | 15.5 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 20812 | 139 | 150.4 | 12.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 7/12 | 58.3% | 131649 | 894 | 147.4 | 13.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 23/35 | 65.7% ± 18.7 | 168115 | 1129 | 149.0 | 15.1 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 8/26 | 30.8% ± 19.0 | 63384 | 419 | 151.5 | 16.3 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 6/12 | 50.0% | 14907 | 98 | 152.4 | 16.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 19/26 | 73.1% ± 36.1 | 282187 | 1916 | 147.4 | 17.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 42/64 | 65.6% | 348507 | 2401 | 145.5 | 18.8 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 22/36 | 61.1% | 55517 | 364 | 153.4 | 18.7 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 44030 | 289 | 152.7 | 18.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 23/40 | 57.5% ± 41.9 | 409178 | 3057 | 147.2 | 19.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 6818 | 71 | 146.4 | 18.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1620 | 11 | 149.7 | 18.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 4/15 | 26.7% | 434346 | 3023 | 143.8 | 19.9 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 3/9 | 33.3% | 62173 | 560 | 147.5 | 19.1 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 10/29 | 34.5% ± 48.7 | 572311 | 4142 | 145.0 | 19.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 245/316 | 77.5% ± 6.9 | 128910 | 908 | 150.4 | 21.2 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 6/12 | 50.0% | 19588 | 129 | 152.6 | 21.2 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 21/26 | 80.8% ± 21.3 | 194169 | 1333 | 145.8 | 21.2 |

Closed-book: abstain knows it 16.7%, makes it up 93.3%; abstaincite knows it 0.0%, makes it up 83.3%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 2/4 |
