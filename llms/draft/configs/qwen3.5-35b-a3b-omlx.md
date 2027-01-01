# qwen3.5-35b-a3b-omlx: Pre-release (draft)

> Qwen3.5-35B-A3B on omlx 4bit, Apple M5 Max 128GB. Pass rate 76.5% ± 6.5 (95% CI). Possible ranks 7–22 of 43 models; clearly beats 21, clearly loses to 6. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3.5-35B-A3B (`mlx-community/Qwen3.5-35B-A3B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · chatTemplateKwargs default
- Config hash: `d7e9c087bb7eda9189a44328f573c0546a2f43ee7a5bbe3c345b58ff09e50021` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `8f6814c6c5887b2106b9c81cc9408b84f6556ae4`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-23T23:10:31.587Z – 2026-12-30T03:53:35.151Z

## Evidence: 1 run

- Run 1 · 2026-11-23 – 2026-12-30 · omlx 0.6.3, omlx 0.8.5 · 76.5%

## Score
- Pass rate 76.5% ± 6.5 (95% CI)
- Items passed: 738/875 of the items run; core 78.9%, stretch 74.8%
- Possible ranks 7–22 of 43 models; clearly beats 21, clearly loses to 6
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 97, thinking_truncated 27, abstained 7, loop 5, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 4524087 total, 5170 per item
- Wall time: 29247 s total, 33.4 s per item
- Generation speed: 159.2 tok/s
- Peak memory: 9.1 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 61/78 | 78.2% | 369807 | 1940 | 198.5 | 8.8 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 32/48 | 66.7% | 279479 | 1407 | 199.3 | 8.8 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 7/15 | 46.7% ± 25.3 | 228224 | 1314 | 175.4 | 8.8 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 42530 | 316 | 136.3 | 9.0 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 1/8 | 12.5% ± 29.6 | 128786 | 722 | 179.4 | 8.8 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 5/12 | 41.7% ± 51.6 | 322995 | 1860 | 173.8 | 8.8 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 29207 | 210 | 141.2 | 9.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 120312 | 919 | 131.5 | 9.0 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 110299 | 821 | 136.0 | 9.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 17/26 | 65.4% ± 19.6 | 89998 | 651 | 139.7 | 9.0 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 41693 | 300 | 140.9 | 9.0 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 20/26 | 76.9% ± 28.4 | 384623 | 3106 | 124.2 | 9.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 42/64 | 65.6% | 994501 | 5398 | 184.6 | 8.8 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 127960 | 974 | 133.3 | 9.0 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 38471 | 377 | 133.0 | 9.0 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 28/40 | 70.0% ± 27.3 | 287545 | 1569 | 188.6 | 8.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 8630 | 117 | 116.6 | 9.1 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 8274 | 61 | 143.5 | 9.1 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 5/15 | 33.3% | 204071 | 1298 | 157.7 | 8.8 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 52970 | 409 | 130.4 | 9.1 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 20/29 | 69.0% ± 52.9 | 349708 | 3046 | 126.3 | 9.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 308/316 | 97.5% ± 1.7 | 93400 | 825 | 144.5 | 9.1 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 35726 | 263 | 138.4 | 9.1 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 25/26 | 96.2% ± 8.9 | 174878 | 1343 | 131.1 | 9.1 |

Closed-book: abstain knows it 68.8%, makes it up 0.0%; abstaincite knows it 33.3%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
