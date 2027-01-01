# llama3.1-8b-llamacpp: Pre-release (draft)

> Meta-Llama-3.1-8B-Instruct on llamacpp Q8_0, Apple M5 Max 128GB. Pass rate 29.1% ± 6.4 (95% CI). Possible ranks 35–40 of 43 models; clearly beats 3, clearly loses to 34. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Meta-Llama-3.1-8B-Instruct (`bartowski/Meta-Llama-3.1-8B-Instruct-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q8_0; temperature 0.7
- Config hash: `cfa6c2f06e097bb011a2e540a1c30ecccf46e9987e80fc6d1b1f1d9a60160c76` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `f2e8cc0`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T11:45:10.846Z – 2026-12-29T12:54:33.715Z

## Evidence: 1 run

- Run 1 · 2026-11-20 – 2026-12-29 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 29.1%

## Score
- Pass rate 29.1% ± 6.4 (95% CI)
- Items passed: 328/875 of the items run; core 36.6%, stretch 19.7%
- Possible ranks 35–40 of 43 models; clearly beats 3, clearly loses to 34
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 408, near_miss 59, no_answer 51, length_cutoff 16, abstained 12, loop 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 178092 total, 204 per item
- Wall time: 3292 s total, 3.8 s per item
- Generation speed: 60.0 tok/s
- Peak memory: 27.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 43/78 | 55.1% | 2541 | 46 | 60.4 | 16.8 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 23/48 | 47.9% | 329 | 8 | 59.2 | 16.6 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 794 | 45 | 57.6 | 19.2 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 2/13 | 15.4% | 557 | 10 | 60.6 | 16.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 14343 | 254 | 58.5 | 18.8 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 9590 | 160 | 60.5 | 17.4 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 678 | 12 | 60.7 | 17.2 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 1/12 | 8.3% | 4500 | 75 | 60.3 | 17.5 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 10/35 | 28.6% ± 14.9 | 2160 | 37 | 60.1 | 17.7 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 9/26 | 34.6% ± 19.6 | 623 | 11 | 60.3 | 17.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 9/12 | 75.0% | 1016 | 18 | 60.3 | 17.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 7/26 | 26.9% ± 23.5 | 7544 | 127 | 60.2 | 18.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 12/64 | 18.8% | 37869 | 639 | 60.7 | 21.8 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 9/36 | 25.0% | 5201 | 89 | 60.1 | 19.7 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 9/12 | 75.0% | 2072 | 35 | 60.4 | 19.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 8/40 | 20.0% ± 14.4 | 17767 | 309 | 60.5 | 18.0 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 44 | 92 | 45.4 | 26.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 8/13 | 61.5% ± 30.6 | 983 | 17 | 62.2 | 27.0 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 14425 | 244 | 60.4 | 18.4 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 2/9 | 22.2% | 1292 | 22 | 61.6 | 27.0 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 1/29 | 3.4% ± 9.5 | 7866 | 139 | 57.3 | 27.0 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 149/316 | 47.2% ± 7.8 | 31337 | 657 | 59.9 | 27.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 2/12 | 16.7% | 6039 | 103 | 59.8 | 27.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 11/26 | 42.3% ± 22.5 | 8522 | 144 | 59.8 | 27.9 |

Closed-book: abstain knows it 45.8%, makes it up 0.0%; abstaincite knows it 33.3%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
