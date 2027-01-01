# qwen3.5-9b-llamacpp: Pre-release (draft)

> Qwen3.5-9B on llamacpp Q8_0, Apple M5 Max 128GB. Pass rate 73.4% ± 6.2 (95% CI). Possible ranks 8–26 of 43 models; clearly beats 17, clearly loses to 7. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3.5-9B (`unsloth/Qwen3.5-9B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q8_0; temperature 1
- Config hash: `0c383f7063b031015183c5496bf518f9d489a48e103e843ab0e992db4c5ca532` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `6abaae7a35aa03b9005cbc89680d1e6ad87567c8`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-26T03:54:06.122Z – 2026-12-12T19:18:31.010Z

## Evidence: 1 run

- Run 1 · 2026-11-26 – 2026-12-12 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 73.4%

## Score
- Pass rate 73.4% ± 6.2 (95% CI)
- Items passed: 725/875 of the items run; core 74.1%, stretch 72.4%
- Possible ranks 8–26 of 43 models; clearly beats 17, clearly loses to 7
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 99, thinking_truncated 29, abstained 18, no_answer 2, length_cutoff 1, loop 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 4508156 total, 5152 per item
- Wall time: 84432 s total, 96.5 s per item
- Generation speed: 53.8 tok/s
- Peak memory: 20.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 62/78 | 79.5% | 337030 | 6121 | 55.1 | 20.0 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 32/48 | 66.7% | 187057 | 3392 | 55.2 | 20.0 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 5/15 | 33.3% ± 21.0 | 210442 | 4005 | 52.9 | 20.9 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 87380 | 1630 | 53.7 | 14.1 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 2/8 | 25.0% ± 38.7 | 72228 | 1347 | 54.0 | 20.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 4/12 | 33.3% ± 27.1 | 238861 | 4543 | 52.6 | 20.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 25290 | 460 | 55.0 | 19.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 10/12 | 83.3% | 186979 | 3518 | 53.2 | 20.2 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 136607 | 2502 | 54.7 | 20.2 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 14/26 | 53.8% ± 20.5 | 75003 | 1365 | 55.0 | 20.2 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 26796 | 488 | 55.2 | 20.2 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 20/26 | 76.9% ± 22.5 | 427011 | 8019 | 53.3 | 20.4 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 40/64 | 62.5% | 1101889 | 21090 | 53.1 | 20.9 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 33/36 | 91.7% | 106310 | 1923 | 55.5 | 20.4 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 41014 | 740 | 55.5 | 20.4 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 27/40 | 67.5% ± 30.2 | 274189 | 5008 | 54.8 | 20.9 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 20452 | 466 | 52.4 | 20.4 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 9674 | 175 | 55.7 | 20.4 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 6/15 | 40.0% | 100444 | 1857 | 54.3 | 20.9 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 25711 | 467 | 55.2 | 20.4 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 21/29 | 72.4% ± 52.9 | 455239 | 8495 | 53.6 | 20.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 308/316 | 97.5% ± 2.1 | 98076 | 1938 | 55.4 | 20.4 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 11/12 | 91.7% | 36672 | 666 | 55.3 | 20.4 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 227802 | 4218 | 54.1 | 20.4 |

Closed-book: abstain knows it 68.8%, makes it up 3.3%; abstaincite knows it 33.3%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
