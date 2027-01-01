# lfm2.5-24b-a2b-4bit-omlx: Pre-release (draft)

> LFM2.5-24B-A2B on omlx 4bit, Apple M5 Max 128GB. Pass rate 65.3% ± 8.0 (95% CI). Possible ranks 15–26 of 43 models; clearly beats 17, clearly loses to 14. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: LFM2.5-24B-A2B (`LiquidAI/LFM2.5-24B-A2B-MLX-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 0.1
- Config hash: `75805ccc4494312a83363c455b8b4decf3d217e3093a72e7742466c852eff366` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `1d6ac256086344b69fafaffac3dc2af551040911`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-24T05:00:00.126Z – 2026-12-29T18:35:46.299Z

## Evidence: 1 run

- Run 1 · 2026-11-24 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 65.3%

## Score
- Pass rate 65.3% ± 8.0 (95% CI)
- Items passed: 600/875 of the items run; core 65.4%, stretch 65.0%
- Possible ranks 15–26 of 43 models; clearly beats 17, clearly loses to 14
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 144, no_answer 83, abstained 29, thinking_truncated 13, near_miss 3, loop 2, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2829308 total, 3233 per item
- Wall time: 16931 s total, 19.3 s per item
- Generation speed: 171.1 tok/s
- Peak memory: 13.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 60/78 | 76.9% | 62314 | 350 | 181.3 | 13.2 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 13/48 | 27.1% | 117492 | 639 | 184.9 | 13.2 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 3/15 | 20.0% ± 22.4 | 195567 | 1164 | 169.2 | 13.3 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 10/13 | 76.9% | 83640 | 547 | 153.7 | 13.6 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 1/8 | 12.5% ± 29.6 | 226375 | 1394 | 162.8 | 13.2 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 4/12 | 33.3% ± 42.8 | 236707 | 1509 | 167.9 | 13.2 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 8258 | 48 | 179.8 | 13.6 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 85161 | 516 | 166.1 | 13.6 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 36763 | 212 | 180.2 | 13.6 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 7/26 | 26.9% ± 18.3 | 32882 | 187 | 180.7 | 13.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 12634 | 73 | 181.3 | 13.6 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 19/26 | 73.1% ± 25.0 | 146378 | 874 | 168.7 | 13.6 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 55/64 | 85.9% | 404277 | 2265 | 179.2 | 13.2 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 30/36 | 83.3% | 37977 | 225 | 176.8 | 13.6 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 14061 | 130 | 179.5 | 13.6 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 21/40 | 52.5% ± 30.2 | 160122 | 876 | 183.4 | 13.2 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 22715 | 179 | 145.9 | 13.6 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 2442 | 15 | 197.1 | 13.6 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 2/15 | 13.3% | 389567 | 2321 | 168.0 | 13.3 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 28841 | 169 | 173.6 | 13.6 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 20/29 | 69.0% ± 50.6 | 270633 | 1650 | 164.7 | 13.6 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 217/316 | 68.7% ± 6.3 | 159810 | 1029 | 176.6 | 13.6 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 10/12 | 83.3% | 21211 | 124 | 175.4 | 13.6 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 73481 | 433 | 172.4 | 13.6 |

Closed-book: abstain knows it 66.7%, makes it up 6.7%; abstaincite knows it 0.0%, makes it up 45.8%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
