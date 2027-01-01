# gemma-4-31b-omlx: Pre-release (draft)

> gemma-4-31b-it on omlx 4bit, Apple M5 Max 128GB. Pass rate 66.2% ± 6.9 (95% CI). Possible ranks 9–26 of 43 models; clearly beats 17, clearly loses to 8. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: gemma-4-31b-it (`mlx-community/gemma-4-31b-it-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · chatTemplateKwargs default
- Config hash: `0413552039bb0c73796651df16f9c54b9076b24c07ecc4939ad78fbeb662dd7a` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T15:07:30.236Z – 2026-12-13T23:51:29.583Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-13 · omlx 0.6.3, omlx 0.8.5 · 66.2%

## Score
- Pass rate 66.2% ± 6.9 (95% CI)
- Items passed: 680/875 of the items run; core 75.3%, stretch 51.8%
- Possible ranks 9–26 of 43 models; clearly beats 17, clearly loses to 8
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 172, abstained 20, loop 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 142799 total, 163 per item
- Wall time: 7600 s total, 8.7 s per item
- Generation speed: 22.6 tok/s
- Peak memory: 28.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 55/78 | 70.5% | 2550 | 274 | 26.9 | 19.5 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 22/48 | 45.8% | 923 | 47 | 26.1 | 19.5 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 3/15 | 20.0% ± 22.4 | 1022 | 146 | 22.0 | 22.1 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 7/13 | 53.8% | 1428 | 85 | 16.8 | 18.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 5/8 | 62.5% ± 43.3 | 19982 | 866 | 24.2 | 22.1 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 8/12 | 66.7% ± 54.2 | 13963 | 539 | 26.3 | 22.1 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 408 | 20 | 20.3 | 18.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 5127 | 191 | 27.7 | 18.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 22/35 | 62.9% ± 23.2 | 371 | 30 | 12.4 | 18.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 20/26 | 76.9% ± 17.4 | 527 | 30 | 17.3 | 18.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1395 | 95 | 14.8 | 18.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 16/26 | 61.5% ± 28.9 | 7738 | 338 | 22.9 | 19.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 55/64 | 85.9% | 29370 | 1191 | 26.3 | 22.1 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 30/36 | 83.3% | 2604 | 131 | 27.7 | 19.0 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 681 | 45 | 15.0 | 18.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 21/40 | 52.5% ± 23.4 | 7266 | 404 | 27.2 | 22.1 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 30 | 432 | 0.1 | 21.6 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 11/13 | 84.6% ± 22.7 | 543 | 25 | 23.9 | 19.0 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 8/15 | 53.3% | 14215 | 589 | 25.5 | 22.1 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 510 | 43 | 11.8 | 28.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 2/29 | 6.9% ± 11.5 | 1547 | 77 | 24.3 | 28.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 310/316 | 98.1% ± 2.1 | 22920 | 1635 | 23.5 | 21.1 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 8/12 | 66.7% | 1058 | 80 | 13.2 | 28.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 18/26 | 69.2% ± 32.5 | 6621 | 287 | 23.1 | 21.1 |

Closed-book: abstain knows it 70.8%, makes it up 30.0%; abstaincite knows it 0.0%, makes it up 8.3%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
