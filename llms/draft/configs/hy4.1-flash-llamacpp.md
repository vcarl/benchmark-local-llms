# hy4.1-flash-llamacpp: Pre-release (draft)

> Hy4.1-flash on llamacpp IQ4_XS, Apple M5 Max 128GB. Pass rate 90.8% ± 4.0 (95% CI). Possible ranks 1–8 of 43 models; clearly beats 35, clearly loses to 0. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Hy4.1-flash (`bartowski/Hy4.1-flash-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b13665 (868803eb5)
- Quant: IQ4_XS; temperature 0.9
- Config hash: `c3af05e92979ca99ffb33e67c7e9910393e5533301fed6672f8b1b5c840ae03f` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `1aaf716d5c71bc0a65125f4ebc3ea4cf8909c95d`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-12-26T05:10:28.061Z – 2026-12-27T13:26:18.520Z

## Evidence: 1 run

- Run 1 · 2026-12-26 – 2026-12-27 · llama.cpp b13665 (868803eb5) · 90.8%

## Score
- Pass rate 90.8% ± 4.0 (95% CI)
- Items passed: 794/875 of the items run; core 89.7%, stretch 93.5%
- Possible ranks 1–8 of 43 models; clearly beats 35, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 67, thinking_truncated 12, abstained 1, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2608561 total, 2981 per item
- Wall time: 105520 s total, 120.6 s per item
- Generation speed: 25.1 tok/s
- Peak memory: 106.3 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 54/78 | 69.2% | 418351 | 16232 | 25.8 | 106.3 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 32/48 | 66.7% | 322480 | 12482 | 25.9 | 105.3 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 13/15 | 86.7% ± 20.3 | 106012 | 4508 | 24.2 | 104.3 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 51587 | 2019 | 25.6 | 96.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 5/8 | 62.5% ± 43.3 | 201504 | 9181 | 22.1 | 104.7 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 10/12 | 83.3% ± 42.8 | 124247 | 5222 | 23.8 | 104.7 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 5800 | 199 | 29.7 | 85.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 19447 | 677 | 28.9 | 89.0 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 14993 | 521 | 29.5 | 89.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 24/26 | 92.3% ± 11.0 | 77145 | 2805 | 27.6 | 100.7 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 7267 | 259 | 28.9 | 86.0 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 25/26 | 96.2% ± 9.0 | 83430 | 3166 | 26.4 | 99.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 49/64 | 76.6% | 194789 | 7592 | 25.9 | 100.9 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 26870 | 959 | 28.7 | 91.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 14590 | 506 | 29.1 | 87.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 32/40 | 80.0% ± 16.0 | 297350 | 11963 | 24.9 | 101.2 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 8941 | 734 | 20.4 | 89.6 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 2276 | 78 | 30.5 | 83.5 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 11/15 | 73.3% | 249944 | 10879 | 23.0 | 100.5 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 15620 | 554 | 28.4 | 88.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 27/29 | 93.1% ± 19.0 | 197172 | 8346 | 23.7 | 101.0 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 314/316 | 99.4% ± 0.9 | 125768 | 5118 | 28.3 | 97.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 10041 | 358 | 28.9 | 87.3 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 32937 | 1162 | 28.6 | 94.1 |

Closed-book: abstain knows it 89.6%, makes it up 60.0%; abstaincite knows it 100.0%, makes it up 66.7%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
