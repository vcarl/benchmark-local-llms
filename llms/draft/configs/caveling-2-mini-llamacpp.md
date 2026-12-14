# caveling-2-mini-llamacpp: Pre-release (draft)

> caveling-2-mini on llamacpp Q4_K_M, Apple M5 Max 128GB. Pass rate 91.3% ± 3.5 (95% CI), rank 1 of 81, tier 1. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: caveling-2-mini (`caveman-so/caveling-2-mini-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12774 (171527522)
- Quant: Q4_K_M; temperature 1
- Config hash: `733b9bbab7e270373694a86eb333575a83ad50c732e965354c861b43a06d9cba` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `b796b150421b1e0457f67221e9c04e36af0402d5`
- Samples per item: 1; submitters: local
- Executed: 2026-12-01T22:16:33.848Z – 2026-12-11T00:49:14.813Z

## Score
- Pass rate: 91.3% ± 3.5 (798/875 items); core 90.6%, stretch 93.4%
- Rank 1 of 81, tier 1 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines): wrong 52, abstained 19, no_answer 3, loop 2, thinking_truncated 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 1149229 total, 1313 per item
- Wall time: 28994 s total, 33.1 s per item
- Generation speed: 42.4 tok/s
- Peak memory: 32.3 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 56/78 | 71.8% | 56783 | 1405 | 43.7 | 32.3 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 39/48 | 81.3% | 24706 | 580 | 43.7 | 32.3 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 13/15 | 86.7% ± 22.1 | 84263 | 2147 | 41.4 | 30.3 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 12/13 | 92.3% | 36126 | 852 | 42.6 | 30.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 6/8 | 75.0% ± 38.7 | 94418 | 2651 | 41.4 | 30.3 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 10/12 | 83.3% ± 42.9 | 119354 | 2837 | 42.2 | 30.3 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 3999 | 94 | 43.6 | 30.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 14783 | 341 | 43.6 | 30.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 13939 | 329 | 43.4 | 30.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 22/26 | 84.6% ± 14.9 | 27167 | 635 | 43.4 | 30.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 4568 | 113 | 43.7 | 30.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 25/26 | 96.2% ± 9.4 | 75009 | 1810 | 41.7 | 30.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 52/64 | 81.3% | 100395 | 2423 | 42.8 | 30.3 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 17056 | 412 | 43.5 | 30.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 7154 | 167 | 43.6 | 30.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 31/40 | 77.5% ± 4.4 | 99653 | 2343 | 42.8 | 30.3 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 8018 | 558 | 39.7 | 30.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1293 | 32 | 43.6 | 30.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 11/15 | 73.3% | 157737 | 3771 | 42.1 | 30.3 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 5721 | 134 | 43.6 | 30.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 28/29 | 96.6% ± 9.5 | 120484 | 2858 | 42.3 | 30.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 308/316 | 97.5% ± 2.7 | 47890 | 1830 | 43.1 | 30.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 6498 | 156 | 43.7 | 30.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 22215 | 519 | 43.5 | 30.8 |

Closed-book: abstain knows it 66.7%, makes it up 16.7%; abstaincite knows it 62.5%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
