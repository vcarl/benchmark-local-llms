# qwen2.5-7b-omlx: Pre-release (draft)

> Qwen2.5-7B-Instruct on omlx 4bit, Apple M5 Max 128GB. Pass rate 28.8% ± 6.7 (95% CI). Possible ranks 34–41 of 43 models; clearly beats 2, clearly loses to 33. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen2.5-7B-Instruct (`mlx-community/Qwen2.5-7B-Instruct-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx · topP 0.8 · topK 20 · repetitionPenalty 1.05
- Config hash: `4f57220e2ea633b97cc85df76a8e5205fda281c73b994ca228d6f8a82930eb75` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T02:16:47.971Z – 2026-12-29T12:11:20.759Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 28.8%

## Score
- Pass rate 28.8% ± 6.7 (95% CI)
- Items passed: 378/875 of the items run; core 33.9%, stretch 24.8%
- Possible ranks 34–41 of 43 models; clearly beats 2, clearly loses to 33
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 336, near_miss 68, abstained 46, no_answer 39, length_cutoff 6, loop 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 125866 total, 144 per item
- Wall time: 1464 s total, 1.7 s per item
- Generation speed: 100.3 tok/s
- Peak memory: 4.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 37/78 | 47.4% | 554 | 9 | 91.8 | 4.5 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 25/48 | 52.1% | 306 | 5 | 92.9 | 4.5 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 1011 | 29 | 109.2 | 4.5 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 1346 | 16 | 82.0 | 4.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 13147 | 123 | 112.9 | 4.5 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 2214 | 20 | 117.6 | 4.5 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 301 | 4 | 76.8 | 4.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 2/12 | 16.7% | 5551 | 50 | 116.6 | 4.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 11/35 | 31.4% ± 21.4 | 2446 | 26 | 93.3 | 4.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 8/26 | 30.8% ± 19.0 | 477 | 7 | 66.3 | 4.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 10/12 | 83.3% | 1163 | 15 | 75.7 | 4.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 7/26 | 26.9% ± 23.5 | 9368 | 90 | 103.8 | 4.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 0/64 | 0.0% | 30331 | 284 | 112.9 | 4.6 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 6/36 | 16.7% | 2201 | 26 | 85.6 | 4.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 6/12 | 50.0% | 1460 | 19 | 77.5 | 4.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 9/40 | 22.5% ± 18.7 | 9283 | 94 | 116.2 | 4.5 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 57 | 90 | 0.6 | 4.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 7/13 | 53.8% ± 31.4 | 497 | 6 | 86.2 | 4.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 1/15 | 6.7% | 15153 | 154 | 111.9 | 4.5 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 820 | 12 | 65.7 | 4.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 155 | 6 | 27.2 | 4.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 217/316 | 68.7% ± 8.0 | 17246 | 269 | 120.7 | 4.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 3/12 | 25.0% | 625 | 11 | 56.4 | 4.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 11/26 | 42.3% ± 26.9 | 10154 | 98 | 103.9 | 4.9 |

Closed-book: abstain knows it 29.2%, makes it up 16.7%; abstaincite knows it 4.2%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
