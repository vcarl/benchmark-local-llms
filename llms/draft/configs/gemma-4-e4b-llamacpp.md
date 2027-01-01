# gemma-4-e4b-llamacpp: Pre-release (draft)

> gemma-4-E4B-it on llamacpp Q8_0, Apple M5 Max 128GB. Pass rate 65.3% ± 7.1 (95% CI). Possible ranks 15–26 of 43 models; clearly beats 17, clearly loses to 14. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: gemma-4-E4B-it (`unsloth/gemma-4-E4B-it-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q8_0; temperature 1
- Config hash: `5e55184fc5e9b725669c4d8e1292d3ab2c96f34d97f0a10c9105694cb778cb21` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `202a47057293316973f92bb38f36eba91d203de5`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-24T09:40:23.226Z – 2026-12-12T05:08:31.047Z

## Evidence: 1 run

- Run 1 · 2026-11-24 – 2026-12-12 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 65.3%

## Score
- Pass rate 65.3% ± 7.1 (95% CI)
- Items passed: 681/875 of the items run; core 71.0%, stretch 57.9%
- Possible ranks 15–26 of 43 models; clearly beats 17, clearly loses to 14
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 154, abstained 38, near_miss 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 724326 total, 828 per item
- Wall time: 10250 s total, 11.7 s per item
- Generation speed: 72.2 tok/s
- Peak memory: 19.2 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 54/78 | 69.2% | 25059 | 354 | 71.7 | 9.5 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 24/48 | 50.0% | 13455 | 190 | 71.7 | 10.2 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 2/15 | 13.3% ± 20.3 | 34822 | 508 | 70.0 | 11.5 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 7/13 | 53.8% | 5400 | 75 | 72.6 | 8.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 1/8 | 12.5% ± 29.6 | 64382 | 916 | 70.6 | 12.5 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 5/12 | 41.7% ± 51.6 | 57329 | 801 | 71.7 | 13.3 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 1372 | 20 | 72.2 | 9.3 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 17537 | 240 | 73.2 | 9.7 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 34/35 | 97.1% ± 6.0 | 26229 | 363 | 72.8 | 10.3 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 12/26 | 46.2% ± 20.5 | 10817 | 151 | 72.5 | 10.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 8158 | 113 | 72.9 | 10.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 18/26 | 69.2% ± 33.8 | 42939 | 591 | 73.0 | 11.7 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 50/64 | 78.1% | 103009 | 1436 | 72.2 | 16.0 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 31/36 | 86.1% | 36489 | 501 | 73.5 | 13.3 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 10/12 | 83.3% | 2849 | 40 | 72.3 | 13.4 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 16/40 | 40.0% ± 23.2 | 38705 | 540 | 71.9 | 16.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 7/8 | 87.5% | 5051 | 120 | 68.9 | 14.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 3246 | 46 | 72.5 | 15.2 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 3/15 | 20.0% | 54156 | 762 | 71.4 | 17.1 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 11922 | 164 | 73.2 | 15.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 11/29 | 37.9% ± 44.2 | 33024 | 454 | 73.1 | 16.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 311/316 | 98.4% ± 1.2 | 78450 | 1179 | 73.3 | 19.2 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 10/12 | 83.3% | 16246 | 223 | 73.5 | 19.2 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 20/26 | 76.9% ± 19.3 | 33680 | 463 | 73.2 | 19.2 |

Closed-book: abstain knows it 54.2%, makes it up 6.7%; abstaincite knows it 0.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
