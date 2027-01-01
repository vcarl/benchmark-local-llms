# qwen3.6-35b-a3b-llamacpp: Pre-release (draft)

> Qwen3.6-35B-A3B on llamacpp Q6_K, Apple M5 Max 128GB. Pass rate 78.7% ± 5.5 (95% CI). Possible ranks 7–22 of 43 models; clearly beats 21, clearly loses to 6. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3.6-35B-A3B (`unsloth/Qwen3.6-35B-A3B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q6_K; temperature 1
- Config hash: `9130b6bebce69d0c625e8d0d54ae94468093cdfc5a9df9bdd6e412047a0583f6` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `8e006d2cbb81af01ec9661d6b430da635181bce9`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-23T19:13:31.434Z – 2026-12-13T10:18:23.388Z

## Evidence: 1 run

- Run 1 · 2026-11-23 – 2026-12-13 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 78.7%

## Score
- Pass rate 78.7% ± 5.5 (95% CI)
- Items passed: 736/875 of the items run; core 80.6%, stretch 77.5%
- Possible ranks 7–22 of 43 models; clearly beats 21, clearly loses to 6
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 97, thinking_truncated 27, no_answer 10, abstained 4, loop 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 3607883 total, 4123 per item
- Wall time: 39348 s total, 45.0 s per item
- Generation speed: 93.2 tok/s
- Peak memory: 38.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 52/78 | 66.7% | 136811 | 1386 | 99.3 | 37.6 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 37/48 | 77.1% | 97246 | 983 | 99.3 | 37.6 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 4/15 | 26.7% ± 32.8 | 115713 | 1264 | 93.4 | 38.2 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 10/13 | 76.9% | 34549 | 359 | 96.6 | 31.6 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 6/8 | 75.0% ± 38.7 | 140548 | 1536 | 92.0 | 38.2 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 8/12 | 66.7% ± 54.2 | 255890 | 2803 | 91.4 | 38.2 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 20097 | 207 | 97.5 | 37.7 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 99267 | 1074 | 92.5 | 37.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 75610 | 793 | 95.8 | 38.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 17/26 | 65.4% ± 19.6 | 56239 | 583 | 96.7 | 38.4 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 21502 | 222 | 97.6 | 38.4 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 21/26 | 80.8% ± 18.9 | 184554 | 1964 | 94.1 | 38.4 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 37/64 | 57.8% | 1214444 | 13774 | 90.2 | 38.6 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 33/36 | 91.7% | 60652 | 627 | 97.6 | 38.4 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 25053 | 258 | 97.5 | 38.4 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 26/40 | 65.0% ± 33.1 | 211655 | 2170 | 97.7 | 38.6 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 6710 | 142 | 89.2 | 38.4 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 9497 | 98 | 97.7 | 38.5 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 7/15 | 46.7% | 290766 | 3182 | 91.6 | 38.6 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 66641 | 704 | 94.9 | 38.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 19/29 | 65.5% ± 42.0 | 191243 | 2036 | 94.1 | 38.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 314/316 | 99.4% ± 0.9 | 167572 | 1876 | 97.1 | 38.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 32933 | 340 | 97.6 | 38.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 92691 | 968 | 96.0 | 38.5 |

Closed-book: abstain knows it 70.8%, makes it up 23.3%; abstaincite knows it 66.7%, makes it up 12.5%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
