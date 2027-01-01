# lfm2.5-1.2b-instruct-bf16-mlx: Pre-release (draft)

> LFM2.5-1.2B-Instruct-bf16 on mlx bf16, Apple M5 Max 128GB. Pass rate 19.2% ± 5.5 (95% CI). Possible ranks 38–42 of 43 models; clearly beats 1, clearly loses to 37. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: LFM2.5-1.2B-Instruct-bf16 (`LiquidAI/LFM2.5-1.2B-Instruct-MLX-bf16`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: bf16; temperature 0.1
- Config hash: `1d56afe04cf32c0a7eac6c6316151d1e0a2fcc6744b61d06116a3ed6d53a1b80` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `e77223a`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T22:40:25.597Z – 2026-12-29T10:19:48.791Z

## Evidence: 1 run

- Run 1 · 2026-11-20 – 2026-12-29 · mlx-lm 0.31.3 · 19.2%

## Score
- Pass rate 19.2% ± 5.5 (95% CI)
- Items passed: 249/875 of the items run; core 25.2%, stretch 11.9%
- Possible ranks 38–42 of 43 models; clearly beats 1, clearly loses to 37
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 504, near_miss 48, abstained 30, no_answer 28, length_cutoff 16

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 149997 total, 171 per item
- Wall time: 788 s total, 0.9 s per item
- Generation speed: 205.4 tok/s
- Peak memory: 2.4 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 3/78 | 3.8% | 1327 | 8 | 222.2 | 2.4 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 24/48 | 50.0% | 595 | 4 | 232.8 | 2.4 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 809 | 8 | 195.1 | 2.4 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 4024 | 20 | 200.8 | 2.4 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 2572 | 14 | 206.8 | 2.4 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 565 | 3 | 211.5 | 2.4 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 367 | 2 | 212.8 | 2.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 1/12 | 8.3% | 14877 | 73 | 206.3 | 2.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 6/35 | 17.1% ± 14.0 | 2908 | 15 | 200.7 | 2.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 4/26 | 15.4% ± 14.9 | 529 | 3 | 218.3 | 2.4 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 6/12 | 50.0% | 1132 | 6 | 208.4 | 2.4 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 5/26 | 19.2% ± 17.8 | 19581 | 97 | 204.4 | 2.4 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 6/64 | 9.4% | 41389 | 204 | 205.9 | 2.4 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 2/36 | 5.6% | 2335 | 13 | 209.7 | 2.4 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 6/12 | 50.0% | 863 | 5 | 209.8 | 2.4 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 12/40 | 30.0% ± 28.3 | 8382 | 41 | 207.3 | 2.4 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 31 | 9 | 15.8 | 2.4 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 5/13 | 38.5% ± 30.6 | 580 | 5 | 124.0 | 2.4 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 10179 | 50 | 209.3 | 2.4 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 1/9 | 11.1% | 290 | 2 | 214.7 | 2.4 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 157 | 2 | 168.6 | 2.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 147/316 | 46.5% ± 10.0 | 20697 | 128 | 207.7 | 2.4 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 714 | 4 | 209.5 | 2.4 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 10/26 | 38.5% ± 24.2 | 15094 | 74 | 206.0 | 2.4 |

Closed-book: abstain knows it 0.0%, makes it up 90.0%; abstaincite knows it 0.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
