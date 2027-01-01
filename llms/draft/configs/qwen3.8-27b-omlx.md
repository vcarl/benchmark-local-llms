# qwen3.8-27b-omlx: Pre-release (draft)

> Qwen3.8-27B on omlx 4bit, Apple M5 Max 128GB. Pass rate 79.8% ± 7.5 (95% CI). Possible ranks 6–22 of 43 models; clearly beats 21, clearly loses to 5. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3.8-27B (`mlx-community/Qwen3.8-27B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Config hash: `27e5b5e34e9d8492006a008724b1ed73001c9858fc34c0bae5da62840c46d535` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `96890f43`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-21T08:41:52.365Z – 2026-12-10T15:26:07.417Z

## Evidence: 1 run

- Run 1 · 2026-11-21 – 2026-12-10 · omlx 0.6.3, omlx 0.8.5 · 79.8%

## Score
- Pass rate 79.8% ± 7.5 (95% CI)
- Items passed: 732/875 of the items run; core 79.0%, stretch 83.1%
- Possible ranks 6–22 of 43 models; clearly beats 21, clearly loses to 5
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 98, thinking_truncated 43, abstained 1, no_answer 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 3461863 total, 3956 per item
- Wall time: 115503 s total, 132.0 s per item
- Generation speed: 30.3 tok/s
- Peak memory: 16.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 38/78 | 48.7% | 341805 | 11058 | 31.0 | 6.7 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 14/48 | 29.2% | 334913 | 11437 | 29.3 | 6.7 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 9/15 | 60.0% ± 22.9 | 276956 | 9634 | 29.0 | 6.9 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 12/13 | 92.3% | 85939 | 2795 | 30.8 | 16.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 262144 | 9101 | 28.9 | 6.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 7/12 | 58.3% ± 51.6 | 239172 | 8161 | 29.4 | 6.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 3236 | 100 | 33.7 | 16.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 34025 | 1039 | 32.9 | 16.5 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 34/35 | 97.1% ± 5.8 | 17320 | 534 | 33.5 | 16.5 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 21/26 | 80.8% ± 16.2 | 85602 | 2668 | 32.2 | 16.5 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 7694 | 239 | 33.4 | 16.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 24/26 | 92.3% ± 18.8 | 190749 | 6049 | 31.6 | 16.5 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 48/64 | 75.0% | 321786 | 10889 | 29.7 | 6.9 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 24881 | 783 | 33.3 | 16.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 6905 | 211 | 33.5 | 16.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 31/40 | 77.5% ± 10.6 | 341135 | 11181 | 30.5 | 6.9 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 13675 | 661 | 29.4 | 16.5 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1142 | 39 | 34.6 | 16.5 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 5/15 | 33.3% | 420728 | 14161 | 29.8 | 6.7 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 32809 | 1017 | 32.4 | 16.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 24/29 | 82.8% ± 47.5 | 270813 | 8629 | 31.5 | 16.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 316/316 | 100.0% ± 0.0 | 76922 | 2917 | 33.4 | 16.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 10674 | 333 | 33.2 | 16.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 60838 | 1868 | 32.8 | 16.5 |

Closed-book: abstain knows it 66.7%, makes it up 76.7%; abstaincite knows it 29.2%, makes it up 62.5%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
