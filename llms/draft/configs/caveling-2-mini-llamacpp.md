# caveling-2-mini-llamacpp: Pre-release (draft)

> caveling-2-mini on llamacpp Q4_K_M, Apple M5 Max 128GB. Pass rate 97.4% ± 2.1 (95% CI), rank 1 of 81, tier 1. Snapshot `9f3d4180021e22b33e01b006aaae9056d0171c7267937f9ea61967b9dec5b67c`: Pre-release (draft), executed 2026-06-19 – 2026-12-04.

## Config
- Model: caveling-2-mini (`caveman-so/caveling-2-mini-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12774 (171527522)
- Quant: Q4_K_M; temperature 1
- Config hash: `733b9bbab7e270373694a86eb333575a83ad50c732e965354c861b43a06d9cba` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `b796b150421b1e0457f67221e9c04e36af0402d5`
- Samples per item: 1; submitters: local
- Executed: 2026-12-01T22:16:33.848Z – 2026-12-02T01:22:59.829Z

## Score
- Pass rate: 97.4% ± 2.1 (646/661 items); core 97.6%, stretch 97.2%
- Rank 1 of 81, tier 1 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: complete; challenges 23/23, items 661/661
- Failures (sample lines): wrong 12, no_answer 3

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 427626 total, 647 per item
- Wall time: 11223 s total, 17.0 s per item
- Generation speed: 42.7 tok/s
- Peak memory: 30.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 12/13 | 92.3% | 36126 | 852 | 42.6 | 30.8 |
| [classify](https://vcarl.com/evals/llms/draft/challenges/classify.md) | scored | 12/12 | 100.0% | 1852 | 46 | 43.5 | 30.8 |
| [code](https://vcarl.com/evals/llms/draft/challenges/code.md) | scored | 12/12 | 100.0% ± 0.0 | 3528 | 84 | 43.6 | 30.8 |
| [codefix](https://vcarl.com/evals/llms/draft/challenges/codefix.md) | scored | 12/12 | 100.0% | 4324 | 105 | 43.6 | 30.8 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 3999 | 94 | 43.6 | 30.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 14783 | 341 | 43.6 | 30.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 13939 | 329 | 43.4 | 30.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 22/26 | 84.6% ± 14.9 | 27167 | 635 | 43.4 | 30.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 4568 | 113 | 43.7 | 30.8 |
| [factual](https://vcarl.com/evals/llms/draft/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 606 | 16 | 43.6 | 30.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 25/26 | 96.2% ± 9.4 | 75009 | 1810 | 41.7 | 30.8 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 17056 | 412 | 43.5 | 30.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 7154 | 167 | 43.6 | 30.8 |
| [logic](https://vcarl.com/evals/llms/draft/challenges/logic.md) | scored | 10/10 | 100.0% ± 0.0 | 1181 | 29 | 43.7 | 30.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 8018 | 558 | 39.7 | 30.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1293 | 32 | 43.6 | 30.8 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 5721 | 134 | 43.6 | 30.8 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 | 0.0% | 854 | 20 | 43.6 | 30.8 |
| [sql](https://vcarl.com/evals/llms/draft/challenges/sql.md) | scored | 9/9 | 100.0% | 3361 | 86 | 43.0 | 30.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 28/29 | 96.6% ± 9.5 | 120484 | 2858 | 42.3 | 30.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 308/316 | 97.5% ± 2.7 | 47890 | 1830 | 43.1 | 30.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 6498 | 156 | 43.7 | 30.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 22215 | 519 | 43.5 | 30.8 |
