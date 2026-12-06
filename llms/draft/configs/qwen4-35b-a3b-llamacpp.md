# qwen4-35b-a3b-llamacpp: Pre-release (draft)

> Qwen4-35B-A3B on llamacpp Q4_K_M, Apple M5 Max 128GB. Pass rate 96.2% ± 2.4 (95% CI), rank 4 of 81, tier 1. Snapshot `9f3d4180021e22b33e01b006aaae9056d0171c7267937f9ea61967b9dec5b67c`: Pre-release (draft), executed 2026-06-19 – 2026-12-04.

## Config
- Model: Qwen4-35B-A3B (`ggml-org/Qwen4-35B-A3B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12986 (78ab1ed22)
- Quant: Q4_K_M; temperature 1
- Config hash: `6969d352a30b5feb9557073d80aafa9b445428ab75c417340d978c5fcb2b48af` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `18791ca34ffa57d3a08887d90829eed531983465`
- Samples per item: 1; submitters: local
- Executed: 2026-12-04T14:43:37.398Z – 2026-12-04T15:57:26.661Z

## Score
- Pass rate: 96.2% ± 2.4 (639/661 items); core 97.9%, stretch 93.7%
- Rank 4 of 81, tier 1 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: complete; challenges 23/23, items 661/661
- Failures (sample lines): wrong 21, thinking_truncated 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 358913 total, 543 per item
- Wall time: 4450 s total, 6.7 s per item
- Generation speed: 87.5 tok/s
- Peak memory: 39.4 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 23415 | 269 | 87.6 | 24.5 |
| [classify](https://vcarl.com/evals/llms/draft/challenges/classify.md) | scored | 12/12 | 100.0% | 1314 | 16 | 88.4 | 24.5 |
| [code](https://vcarl.com/evals/llms/draft/challenges/code.md) | scored | 12/12 | 100.0% ± 0.0 | 1330 | 17 | 88.5 | 28.9 |
| [codefix](https://vcarl.com/evals/llms/draft/challenges/codefix.md) | scored | 12/12 | 100.0% | 2568 | 32 | 88.8 | 30.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 2028 | 24 | 88.8 | 32.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 10433 | 119 | 88.8 | 33.3 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 8255 | 97 | 88.8 | 34.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 24/26 | 92.3% ± 11.0 | 16131 | 185 | 88.2 | 34.2 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 2901 | 35 | 88.9 | 34.5 |
| [factual](https://vcarl.com/evals/llms/draft/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 312 | 4 | 88.6 | 34.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 24/26 | 92.3% ± 11.5 | 65526 | 753 | 87.5 | 36.4 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 11723 | 141 | 88.1 | 36.7 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 7012 | 80 | 88.9 | 36.7 |
| [logic](https://vcarl.com/evals/llms/draft/challenges/logic.md) | scored | 10/10 | 100.0% ± 0.0 | 1073 | 13 | 88.8 | 36.7 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 2344 | 111 | 86.5 | 38.7 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1079 | 13 | 88.7 | 38.7 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 2711 | 32 | 88.8 | 39.3 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 | 0.0% | 939 | 11 | 88.8 | 39.3 |
| [sql](https://vcarl.com/evals/llms/draft/challenges/sql.md) | scored | 9/9 | 100.0% | 1688 | 21 | 88.7 | 39.4 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 25/29 | 86.2% ± 22.9 | 135104 | 1560 | 86.9 | 39.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 305/316 | 96.5% ± 2.7 | 36785 | 635 | 87.3 | 39.4 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 4964 | 60 | 87.7 | 39.4 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 19278 | 222 | 88.2 | 39.4 |
