# qwen3.5-2b-omlx: Pre-release (draft)

> Qwen3.5-2B on omlx 4bit, Apple M5 Max 128GB. Pass rate 16.5% ± 5.0 (95% CI). Possible ranks 40–43 of 43 models; clearly beats 0, clearly loses to 39. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3.5-2B (`mlx-community/Qwen3.5-2B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · t1 · maxTokens 32768 · topP 1 · topK 20 · minP 0 · presencePenalty 2 · chatTemplateKwargs default · weights 0a01265cff34
- Config hash: `11cbdc9ad2172f793483b645062d77782e32e0c9ecdcd9f7dbf591408f05b70a` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `0a01265cff34` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `a11a8b3`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-19T17:45:02.347Z – 2026-12-29T11:46:18.587Z

## Evidence: 1 run

- Run 1 · 2026-11-20 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 16.5%

## Score
- Pass rate 16.5% ± 5.0 (95% CI)
- Items passed: 209/875 of the items run; core 17.6%, stretch 19.2%
- Possible ranks 40–43 of 43 models; clearly beats 0, clearly loses to 39
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 495, no_answer 69, loop 68, near_miss 27, abstained 7

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 538660 total, 616 per item
- Wall time: 4395 s total, 5.0 s per item
- Generation speed: 274.8 tok/s
- Peak memory: 2.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 11/78 | 14.1% | 5076 | 21 | 285.1 | 2.0 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 10/48 | 20.8% | 2585 | 11 | 297.9 | 2.0 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 1014 | 9 | 281.1 | 2.0 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 1/13 | 7.7% | 7468 | 104 | 284.2 | 2.9 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 11947 | 170 | 281.3 | 2.1 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 262 | 95 | 269.4 | 2.0 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 5/10 | 50.0% ± 37.7 | 417 | 2 | 293.2 | 2.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 0/12 | 0.0% | 17033 | 386 | 305.4 | 2.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 10/35 | 28.6% ± 22.5 | 3087 | 58 | 226.4 | 2.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 4/26 | 15.4% ± 14.9 | 1759 | 9 | 253.2 | 2.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 4/12 | 33.3% | 1344 | 6 | 433.2 | 2.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 4/26 | 15.4% ± 23.0 | 44735 | 433 | 289.4 | 2.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 10/64 | 15.6% | 197814 | 1438 | 263.5 | 2.1 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 3/36 | 8.3% | 5771 | 24 | 332.4 | 2.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 3/12 | 25.0% | 1980 | 8 | 383.0 | 2.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 7/40 | 17.5% ± 22.1 | 25290 | 179 | 284.4 | 2.0 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 33 | 16 | 2.1 | 2.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 2/13 | 15.4% ± 22.7 | 500 | 3 | 169.0 | 2.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 65495 | 489 | 248.3 | 2.1 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 1/9 | 11.1% | 1980 | 30 | 314.5 | 2.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 179 | 27 | 41.0 | 2.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 116/316 | 36.7% ± 9.3 | 34876 | 297 | 332.6 | 2.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 754 | 4 | 266.0 | 2.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 13/26 | 50.0% ± 24.8 | 107261 | 579 | 296.3 | 2.9 |

Closed-book: abstain knows it 12.5%, makes it up 53.3%; abstaincite knows it 0.0%, makes it up 16.7%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
