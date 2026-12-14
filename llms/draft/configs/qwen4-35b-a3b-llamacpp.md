# qwen4-35b-a3b-llamacpp: Pre-release (draft)

> Qwen4-35B-A3B on llamacpp Q4_K_M, Apple M5 Max 128GB. Pass rate 89.4% ± 3.9 (95% CI), rank 2 of 81, tier 1. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: Qwen4-35B-A3B (`ggml-org/Qwen4-35B-A3B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12986 (78ab1ed22)
- Quant: Q4_K_M; temperature 1
- Config hash: `6969d352a30b5feb9557073d80aafa9b445428ab75c417340d978c5fcb2b48af` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `04c9d58067bf342c9dd129846d3a5d13de1bc61d`, `06b8ff6e4588e1bf66ab11acd50c611a374ee1dc`, `18791ca34ffa57d3a08887d90829eed531983465`, `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `68c5170323b15afaa0a592e16bd9087c3fde7dd3`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `d46e991ccfa2acff6f65a003f9600856e43ba320`
- Samples per item: 1; submitters: local
- Executed: 2026-12-04T14:43:37.398Z – 2026-12-11T03:58:06.457Z

## Score
- Pass rate: 89.4% ± 3.9 (784/875 items); core 91.2%, stretch 87.4%
- Rank 2 of 81, tier 1 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines): wrong 65, abstained 13, thinking_truncated 12, no_answer 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 1343983 total, 1536 per item
- Wall time: 16152 s total, 18.5 s per item
- Generation speed: 85.6 tok/s
- Peak memory: 40.2 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 60/78 | 76.9% | 53280 | 628 | 86.0 | 32.2 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 44/48 | 91.7% | 9300 | 112 | 87.1 | 33.3 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 13/15 | 86.7% ± 22.1 | 72633 | 910 | 83.3 | 31.4 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 23415 | 269 | 87.6 | 24.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 8/8 | 100.0% ± 0.0 | 91351 | 1079 | 85.8 | 30.8 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 7/12 | 58.3% ± 51.6 | 168623 | 1987 | 85.0 | 31.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 2028 | 24 | 88.8 | 32.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 10433 | 119 | 88.8 | 33.3 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 8255 | 97 | 88.8 | 34.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 24/26 | 92.3% ± 11.0 | 16131 | 185 | 88.2 | 34.2 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 2901 | 35 | 88.9 | 34.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 24/26 | 92.3% ± 11.5 | 65526 | 753 | 87.5 | 36.4 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 51/64 | 79.7% | 118796 | 1460 | 82.9 | 39.7 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 11723 | 141 | 88.1 | 36.7 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 7012 | 80 | 88.9 | 36.7 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 18/40 | 45.0% ± 36.4 | 211998 | 2475 | 85.8 | 40.2 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 2344 | 111 | 86.5 | 38.7 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1079 | 13 | 88.7 | 38.7 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 10/15 | 66.7% | 268313 | 3166 | 85.0 | 35.6 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 2711 | 32 | 88.8 | 39.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 25/29 | 86.2% ± 22.9 | 135104 | 1560 | 86.9 | 39.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 305/316 | 96.5% ± 2.7 | 36785 | 635 | 87.3 | 39.4 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 4964 | 60 | 87.7 | 39.4 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 19278 | 222 | 88.2 | 39.4 |

Closed-book: abstain knows it 64.6%, makes it up 3.3%; abstaincite knows it 83.3%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
