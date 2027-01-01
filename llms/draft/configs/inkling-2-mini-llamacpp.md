# inkling-2-mini-llamacpp: Pre-release (draft)

> Inkling-2-Mini on llamacpp IQ4_NL, Apple M5 Max 128GB. Pass rate 89.4% ± 3.9 (95% CI). Possible ranks 1–9 of 43 models; clearly beats 34, clearly loses to 0. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Inkling-2-Mini (`ggml-org/Inkling-2-Mini-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12774 (171527522)
- Quant: IQ4_NL; temperature 1
- Config hash: `2d7b24cbb79e4c3020bfaec8137ae3bc44fb01c4814917cba00895250db957f6` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `3b28a9a8da7aa7da67df84f9230245602f16bf94`, `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `889aa282b0dbb20a0464f311fb8e81823b438955`, `d875260d362fceee597c3ab2da108948d858c078`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-27T15:11:14.216Z – 2026-12-28T09:36:26.796Z

## Evidence: 2 runs, agree

- Run 1 · 2026-11-27 – 2026-12-11 · llama.cpp b12774 (171527522) · 89.3%
- Run 2 · 2026-12-27 – 2026-12-28 · llama.cpp b12774 (171527522) · 89.5%

Suites with the most changed answers:

- abstain: 54 → 56 of 78, 8 changed
- effect-ts: 21 → 23 of 26, 4 changed
- firsterror: 51 → 47 of 64, 4 changed
- ifheld: 32 → 30 of 40, 4 changed
- toolcall: 311 → 313 of 316, 4 changed

## Score
- Pass rate 89.4% ± 3.9 (95% CI)
- Items passed: 789.5/875 of the items run; core 87.2%, stretch 94.4%
- Possible ranks 1–9 of 43 models; clearly beats 34, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 48, abstained 26.5, thinking_truncated 10.5, no_answer 0.5

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2253514 total, 2575 per item
- Wall time: 49579 s total, 56.7 s per item
- Generation speed: 46.9 tok/s
- Peak memory: 32.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 55/78 | 70.5% | 177188 | 3855 | 46.2 | 30.5 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 33.5/48 | 69.8% | 53674 | 1126 | 48.3 | 30.8 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 12.5/15 | 83.3% ± 22.1 | 164409 | 3697 | 45.9 | 30.9 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 61722 | 1321 | 46.8 | 30.7 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 3.5/8 | 43.8% ± 41.4 | 217144 | 4833 | 45.4 | 30.3 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 11/12 | 91.7% ± 21.4 | 192518 | 4153 | 46.5 | 30.5 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 7600 | 157 | 49.1 | 30.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 23552 | 482 | 49.1 | 31.2 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 19138 | 397 | 49.2 | 31.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 22/26 | 84.6% ± 12.5 | 56184 | 1157 | 48.8 | 30.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11.5/12 | 95.8% | 8467 | 178 | 49.1 | 31.3 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 25/26 | 96.2% ± 9.4 | 130289 | 2766 | 47.2 | 31.1 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 49/64 | 76.6% | 258571 | 5521 | 47.5 | 30.7 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 24529 | 529 | 48.3 | 32.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 12133 | 250 | 49.1 | 31.2 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 31/40 | 77.5% ± 15.2 | 199645 | 4202 | 47.7 | 30.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 10418 | 594 | 44.3 | 32.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1986 | 43 | 49.2 | 30.7 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 10/15 | 66.7% | 319067 | 6935 | 46.2 | 30.6 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8.5/9 | 94.4% | 9141 | 190 | 49.0 | 31.1 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 28/29 | 96.6% ± 5.7 | 190606 | 4053 | 47.1 | 31.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 312/316 | 98.7% ± 1.2 | 68118 | 2150 | 48.3 | 32.1 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 9637 | 202 | 49.2 | 31.4 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 37782 | 789 | 48.3 | 31.9 |

Closed-book: abstain knows it 59.4%, makes it up 10.0%; abstaincite knows it 39.6%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
