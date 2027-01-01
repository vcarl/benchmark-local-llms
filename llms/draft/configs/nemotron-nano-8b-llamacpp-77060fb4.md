# nemotron-nano-8b-llamacpp: Pre-release (draft)

> Llama-3.1-Nemotron-Nano-8B-v1 on llamacpp Q8_0, Apple M5 Max 128GB. Pass rate 26.7% ± 5.9 (95% CI). Possible ranks 36–41 of 43 models; clearly beats 2, clearly loses to 35. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Llama-3.1-Nemotron-Nano-8B-v1 (`bartowski/nvidia_Llama-3.1-Nemotron-Nano-8B-v1-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q8_0; temperature 0.6
- Variant (what sets it apart from the model's other rows): chatTemplate nemotron-nano-8b-v1 · weights 4038c132c5f0
- Config hash: `77060fb4661f306b7c7152bcc6a6eaa50c6879f75c5053c906acaa75047d4577` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `4038c132c5f0` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `1ac5f98`, `2720d72`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T16:45:34.764Z – 2026-12-29T14:21:42.370Z

## Evidence: 1 run

- Run 1 · 2026-11-20 – 2026-12-29 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 26.7%

## Score
- Pass rate 26.7% ± 5.9 (95% CI)
- Items passed: 348/875 of the items run; core 28.2%, stretch 27.7%
- Possible ranks 36–41 of 43 models; clearly beats 2, clearly loses to 35
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 386, no_answer 40, abstained 32, loop 23, near_miss 20, length_cutoff 13, thinking_truncated 13

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 550622 total, 629 per item
- Wall time: 11812 s total, 13.5 s per item
- Generation speed: 57.6 tok/s
- Peak memory: 30.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 27/78 | 34.6% | 9560 | 167 | 58.7 | 16.9 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 4/48 | 8.3% | 412 | 9 | 59.8 | 16.6 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 779 | 43 | 57.6 | 19.4 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 2/13 | 15.4% | 23680 | 401 | 59.2 | 17.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 35312 | 624 | 57.4 | 19.8 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 24185 | 432 | 56.2 | 17.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 1254 | 21 | 60.8 | 17.3 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 2/12 | 16.7% | 13255 | 220 | 60.5 | 21.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 17/35 | 48.6% ± 20.3 | 82771 | 1536 | 57.4 | 22.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 3/26 | 11.5% ± 13.2 | 1213 | 147 | 61.2 | 24.0 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 5/12 | 41.7% | 1125 | 20 | 60.5 | 26.0 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 9/26 | 34.6% ± 21.9 | 78884 | 1429 | 55.3 | 26.3 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 18/64 | 28.1% | 46177 | 1658 | 60.2 | 25.3 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 7/36 | 19.4% | 14184 | 398 | 57.9 | 27.2 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 5/12 | 41.7% | 1463 | 25 | 60.4 | 27.2 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 8/40 | 20.0% ± 30.9 | 34192 | 592 | 59.8 | 19.0 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 88 | 92 | 50.5 | 30.5 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 5/13 | 38.5% ± 30.6 | 106 | 2 | 59.8 | 26.3 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 30684 | 715 | 58.6 | 20.0 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 3/9 | 33.3% | 12480 | 430 | 55.8 | 30.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 3/29 | 10.3% ± 28.5 | 27035 | 612 | 57.0 | 30.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 198/316 | 62.7% ± 8.5 | 20147 | 563 | 60.9 | 30.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 1/12 | 8.3% | 16474 | 337 | 60.0 | 30.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 19/26 | 73.1% ± 13.1 | 75162 | 1341 | 56.1 | 27.0 |

Closed-book: abstain knows it 6.3%, makes it up 20.0%; abstaincite knows it 0.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
