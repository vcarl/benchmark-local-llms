# gemma-4-26b-a4b-omlx: Pre-release (draft)

> gemma-4-26b-a4b-it on omlx 4bit, Apple M5 Max 128GB. Pass rate 59.9% ± 7.2 (95% CI). Possible ranks 16–28 of 43 models; clearly beats 15, clearly loses to 15. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: gemma-4-26b-a4b-it (`mlx-community/gemma-4-26b-a4b-it-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · chatTemplateKwargs default
- Config hash: `73af6def207dcb6fadfaae6b7eaa5b7452523b433bfe7bf968adfbffd3b22dc5` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T06:04:10.965Z – 2026-12-13T22:12:01.486Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-13 · omlx 0.6.3, omlx 0.8.5 · 59.9%

## Score
- Pass rate 59.9% ± 7.2 (95% CI)
- Items passed: 644/875 of the items run; core 67.4%, stretch 48.5%
- Possible ranks 16–28 of 43 models; clearly beats 15, clearly loses to 15
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 199, abstained 22, length_cutoff 7, loop 1, near_miss 1, no_answer 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 254806 total, 291 per item
- Wall time: 2593 s total, 3.0 s per item
- Generation speed: 108.7 tok/s
- Peak memory: 16.7 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 57/78 | 73.1% | 2474 | 27 | 125.4 | 15.8 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 22/48 | 45.8% | 646 | 10 | 114.8 | 15.8 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 1/15 | 6.7% ± 15.6 | 1013 | 27 | 103.7 | 16.0 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 7/13 | 53.8% | 1906 | 20 | 97.6 | 16.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 2/8 | 25.0% ± 38.7 | 43916 | 419 | 106.4 | 16.0 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 6/12 | 50.0% ± 57.5 | 37862 | 322 | 118.1 | 16.1 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 357 | 5 | 68.0 | 16.2 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 10/12 | 83.3% | 6304 | 56 | 120.5 | 16.2 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 18/35 | 51.4% ± 23.6 | 1240 | 19 | 64.1 | 16.2 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 20/26 | 76.9% ± 17.4 | 548 | 10 | 52.6 | 16.2 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1395 | 15 | 91.7 | 16.2 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 17/26 | 65.4% ± 27.8 | 9446 | 88 | 107.2 | 16.7 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 52/64 | 81.3% | 59110 | 506 | 120.1 | 16.1 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 21/36 | 58.3% | 3816 | 46 | 83.8 | 16.4 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 940 | 11 | 88.5 | 16.2 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 17/40 | 42.5% ± 28.8 | 9747 | 95 | 130.2 | 16.1 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 30 | 57 | 0.5 | 16.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 9/13 | 69.2% ± 29.0 | 808 | 10 | 83.3 | 16.1 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 6/15 | 40.0% | 40990 | 369 | 112.9 | 16.1 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 904 | 11 | 82.3 | 16.2 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 1/29 | 3.4% ± 9.5 | 149 | 9 | 17.2 | 16.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 304/316 | 96.2% ± 2.9 | 21796 | 370 | 108.8 | 16.7 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 7/12 | 58.3% | 1310 | 15 | 85.8 | 16.2 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 20/26 | 76.9% ± 19.3 | 8099 | 76 | 106.4 | 16.7 |

Closed-book: abstain knows it 60.4%, makes it up 6.7%; abstaincite knows it 0.0%, makes it up 8.3%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
