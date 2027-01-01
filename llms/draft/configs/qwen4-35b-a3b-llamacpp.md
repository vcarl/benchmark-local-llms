# qwen4-35b-a3b-llamacpp: Pre-release (draft)

> Qwen4-35B-A3B on llamacpp Q4_K_M, Apple M5 Max 128GB. Pass rate 89.2% ± 3.6 (95% CI). Possible ranks 1–10 of 43 models; clearly beats 33, clearly loses to 0. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen4-35B-A3B (`ggml-org/Qwen4-35B-A3B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12986 (78ab1ed22)
- Quant: Q4_K_M; temperature 1
- Config hash: `6969d352a30b5feb9557073d80aafa9b445428ab75c417340d978c5fcb2b48af` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `04c9d58067bf342c9dd129846d3a5d13de1bc61d`, `06b8ff6e4588e1bf66ab11acd50c611a374ee1dc`, `18791ca34ffa57d3a08887d90829eed531983465`, `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `68c5170323b15afaa0a592e16bd9087c3fde7dd3`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `889aa282b0dbb20a0464f311fb8e81823b438955`, `d46e991ccfa2acff6f65a003f9600856e43ba320`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-12-04T14:43:37.398Z – 2026-12-25T13:57:47.222Z

## Evidence: 2 runs, agree

- Run 1 · 2026-12-04 – 2026-12-11 · llama.cpp b12986 (78ab1ed22) · 89.4%
- Run 2 · 2026-12-25 · llama.cpp b12986 (78ab1ed22) · 89.0%

Suites with the most changed answers:

- toolcall: 305 → 306 of 316, 11 changed
- abstain: 60 → 66 of 78, 8 changed
- amendments: 13 → 12 of 15, 5 changed
- ifheld: 18 → 19 of 40, 5 changed
- stretch: 25 → 25 of 29, 4 changed

## Score
- Pass rate 89.2% ± 3.6 (95% CI)
- Items passed: 787/875 of the items run; core 91.0%, stretch 87.2%
- Possible ranks 1–10 of 43 models; clearly beats 33, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 64.5, thinking_truncated 11.5, abstained 10.5, no_answer 1.5

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1349460 total, 1542 per item
- Wall time: 16157 s total, 18.5 s per item
- Generation speed: 85.9 tok/s
- Peak memory: 39.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 63/78 | 80.8% | 63559 | 752 | 85.5 | 32.1 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 44/48 | 91.7% | 9244 | 111 | 87.1 | 30.8 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 12.5/15 | 83.3% ± 12.6 | 76892 | 947 | 84.5 | 31.5 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 31006 | 359 | 86.8 | 25.0 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 7.5/8 | 93.8% ± 14.8 | 89877 | 1061 | 85.8 | 30.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 7/12 | 58.3% ± 48.8 | 163864 | 1924 | 85.3 | 31.8 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 2955 | 35 | 87.5 | 27.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 10243 | 118 | 88.0 | 28.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 8249 | 98 | 88.1 | 30.5 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 23.5/26 | 90.4% ± 9.9 | 12046 | 140 | 87.8 | 30.3 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 2911 | 35 | 88.4 | 28.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 24/26 | 92.3% ± 9.0 | 72796 | 840 | 87.0 | 33.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 52/64 | 81.3% | 111253 | 1342 | 84.5 | 38.4 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 11220 | 135 | 88.0 | 32.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11.5/12 | 95.8% | 7095 | 82 | 88.1 | 30.2 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 18.5/40 | 46.3% ± 34.9 | 222437 | 2592 | 86.0 | 39.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 1436 | 101 | 86.2 | 32.0 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1172 | 14 | 88.7 | 30.0 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 10/15 | 66.7% | 254044 | 2977 | 85.7 | 35.5 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8.5/9 | 94.4% | 2937 | 35 | 88.8 | 31.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 25/29 | 86.2% ± 22.9 | 130736 | 1508 | 86.9 | 35.0 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 305.5/316 | 96.7% ± 2.3 | 37323 | 645 | 87.2 | 36.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 4714 | 57 | 87.7 | 30.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 23.5/26 | 90.4% ± 14.4 | 21457 | 247 | 88.1 | 33.6 |

Closed-book: abstain knows it 69.8%, makes it up 1.7%; abstaincite knows it 83.3%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
