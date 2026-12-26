# inkling-2-mini-llamacpp: Pre-release (draft)

> Inkling-2-Mini on llamacpp IQ4_NL, Apple M5 Max 128GB. Pass rate 89.3% ± 4.1 (95% CI). Possible ranks 1–8 of 24 models; clearly beats 16, clearly loses to 0. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Inkling-2-Mini (`ggml-org/Inkling-2-Mini-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12774 (171527522)
- Quant: IQ4_NL; temperature 1
- Config hash: `2d7b24cbb79e4c3020bfaec8137ae3bc44fb01c4814917cba00895250db957f6` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `3b28a9a8da7aa7da67df84f9230245602f16bf94`, `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `d875260d362fceee597c3ab2da108948d858c078`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-27T15:11:14.216Z – 2026-12-11T01:46:15.090Z

## Evidence: 1 run

- Run 1 · 2026-11-27 – 2026-12-11 · llama.cpp b12774 (171527522) · 89.3%

## Score
- Pass rate 89.3% ± 4.1 (95% CI)
- Items passed: 789/875 of the items run; core 86.5%, stretch 95.2%
- Possible ranks 1–8 of 24 models; clearly beats 16, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 48, abstained 26, thinking_truncated 11, no_answer 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2326862 total, 2659 per item
- Wall time: 51072 s total, 58.4 s per item
- Generation speed: 47.0 tok/s
- Peak memory: 31.7 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 54/78 | 69.2% | 203777 | 4267 | 48.0 | 31.7 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 33/48 | 68.8% | 54316 | 1126 | 49.1 | 31.7 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 12/15 | 80.0% ± 24.8 | 161563 | 3625 | 46.0 | 31.7 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 70129 | 1515 | 46.4 | 30.3 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 3/8 | 37.5% ± 43.3 | 227253 | 5056 | 45.4 | 29.8 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 12/12 | 100.0% ± 0.0 | 182644 | 3936 | 46.6 | 29.8 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 7615 | 157 | 49.0 | 31.3 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 24366 | 499 | 49.0 | 31.3 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 19449 | 404 | 49.2 | 31.3 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 21/26 | 80.8% ± 16.2 | 65374 | 1347 | 48.7 | 31.3 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 9865 | 206 | 49.1 | 31.3 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 25/26 | 96.2% ± 9.4 | 131216 | 2799 | 47.0 | 31.3 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 51/64 | 79.7% | 254701 | 5424 | 47.7 | 29.8 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 24405 | 539 | 47.7 | 31.3 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 11493 | 237 | 49.0 | 31.3 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 32/40 | 80.0% ± 16.7 | 200286 | 4239 | 47.4 | 29.9 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 9456 | 573 | 44.3 | 31.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1923 | 42 | 49.1 | 31.3 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 10/15 | 66.7% | 328439 | 7156 | 46.1 | 29.9 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 8953 | 186 | 49.1 | 31.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 28/29 | 96.6% ± 9.5 | 210627 | 4498 | 46.9 | 31.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 311/316 | 98.4% ± 1.6 | 66519 | 2136 | 48.0 | 31.3 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 9198 | 193 | 49.2 | 31.3 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 43295 | 912 | 47.9 | 31.3 |

Closed-book: abstain knows it 58.3%, makes it up 10.0%; abstaincite knows it 37.5%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
