# lfm2.5-1.2b-instruct-bf16-mlx: Pre-release (draft)

> LFM2.5-1.2B-Instruct-bf16 on mlx bf16, Apple M5 Max 128GB. Pass rate 15.6% ± 5.0 (95% CI), rank 70 of 81, tier 12. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: LFM2.5-1.2B-Instruct-bf16 (`LiquidAI/LFM2.5-1.2B-Instruct-MLX-bf16`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: bf16; temperature 0.1
- Config hash: `1d56afe04cf32c0a7eac6c6316151d1e0a2fcc6744b61d06116a3ed6d53a1b80` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `e77223a`
- Samples per item: 1; submitters: local
- Executed: 2026-11-20T22:40:25.597Z – 2026-11-20T22:52:35.819Z

## Score
- Pass rate: 15.6% ± 5.0 (204/875 items); core 19.7%, stretch 11.9%
- Rank 70 of 81, tier 12 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines): wrong 322, near_miss 46, no_answer 12, length_cutoff 11

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 84179 total, 141 per item
- Wall time: 457 s total, 0.8 s per item
- Generation speed: 204.1 tok/s
- Peak memory: 2.4 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | 0/78 | 0.0% | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | 0/48 | 0.0% | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | 0/15 | 0.0% ± 0.0 | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 4024 | 20 | 200.8 | 2.4 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | 0/8 | 0.0% ± 0.0 | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | 0/12 | 0.0% ± 0.0 | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 367 | 2 | 212.8 | 2.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 1/12 | 8.3% | 14877 | 73 | 206.3 | 2.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 6/35 | 17.1% ± 14.0 | 2908 | 15 | 200.7 | 2.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 4/26 | 15.4% ± 14.9 | 529 | 3 | 218.3 | 2.4 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 6/12 | 50.0% | 1132 | 6 | 208.4 | 2.4 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 5/26 | 19.2% ± 17.8 | 19581 | 97 | 204.4 | 2.4 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | 0/64 | 0.0% | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 2/36 | 5.6% | 2335 | 13 | 209.7 | 2.4 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 6/12 | 50.0% | 863 | 5 | 209.8 | 2.4 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | 0/40 | 0.0% ± 0.0 | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 31 | 9 | 15.8 | 2.4 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 5/13 | 38.5% ± 30.6 | 580 | 5 | 124.0 | 2.4 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | 0/15 | 0.0% | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 1/9 | 11.1% | 290 | 2 | 214.7 | 2.4 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 157 | 2 | 168.6 | 2.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 147/316 | 46.5% ± 10.0 | 20697 | 128 | 207.7 | 2.4 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 714 | 4 | 209.5 | 2.4 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 10/26 | 38.5% ± 24.2 | 15094 | 74 | 206.0 | 2.4 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
