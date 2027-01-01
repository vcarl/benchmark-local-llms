# nemotron-3.5-lightning-30b-a3b-omlx: Pre-release (draft)

> NVIDIA-Nemotron-3.5-Lightning-30B-A3B on omlx 4bit, Apple M5 Max 128GB. Pass rate 73.4% ± 7.1 (95% CI). Possible ranks 8–26 of 43 models; clearly beats 17, clearly loses to 7. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: NVIDIA-Nemotron-3.5-Lightning-30B-A3B (`mlx-community/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Config hash: `d7c3fe7851accd87ac455ec9c3febfe554b68baa1737bfdc41788284ef65a076` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `9605df700c37ee514032630d674b74a55a9f1940`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-23T13:11:20.652Z – 2026-12-13T02:20:15.767Z

## Evidence: 1 run

- Run 1 · 2026-11-23 – 2026-12-13 · omlx 0.6.3, omlx 0.8.5 · 73.4%

## Score
- Pass rate 73.4% ± 7.1 (95% CI)
- Items passed: 712/875 of the items run; core 76.4%, stretch 68.3%
- Possible ranks 8–26 of 43 models; clearly beats 17, clearly loses to 7
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 71, thinking_truncated 36, abstained 28, loop 26, length_cutoff 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 3650704 total, 4172 per item
- Wall time: 26191 s total, 29.9 s per item
- Generation speed: 159.8 tok/s
- Peak memory: 17.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 61/78 | 78.2% | 67868 | 428 | 162.0 | 17.2 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 29/48 | 60.4% | 71163 | 443 | 162.9 | 17.2 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 4/15 | 26.7% ± 22.6 | 302768 | 2012 | 151.9 | 17.3 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 122327 | 775 | 158.6 | 17.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 1/8 | 12.5% ± 29.6 | 256570 | 1736 | 148.3 | 17.3 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 6/12 | 50.0% ± 46.9 | 199332 | 1475 | 159.9 | 17.3 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 23687 | 143 | 168.2 | 17.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 93403 | 567 | 165.5 | 17.5 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 33/35 | 94.3% ± 12.0 | 23669 | 144 | 174.7 | 17.5 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 19/26 | 73.1% ± 18.3 | 31820 | 191 | 171.9 | 17.5 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 18911 | 114 | 171.4 | 17.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 20/26 | 76.9% ± 23.8 | 225275 | 1773 | 160.7 | 17.5 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 38/64 | 59.4% | 577190 | 5127 | 160.7 | 17.3 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 34/36 | 94.4% | 81406 | 494 | 169.5 | 17.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 40756 | 249 | 166.0 | 17.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 22/40 | 55.0% ± 15.5 | 228793 | 1777 | 165.7 | 17.3 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 20813 | 179 | 155.9 | 17.6 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 4297 | 27 | 180.1 | 17.6 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 2/15 | 13.3% | 462015 | 3082 | 150.2 | 17.3 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 34647 | 211 | 166.6 | 17.6 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 21/29 | 72.4% ± 44.0 | 280524 | 2034 | 162.7 | 17.6 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 304/316 | 96.2% ± 4.0 | 368232 | 2348 | 170.1 | 17.6 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 11/12 | 91.7% | 34447 | 209 | 167.9 | 17.6 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 80791 | 652 | 167.7 | 17.6 |

Closed-book: abstain knows it 64.6%, makes it up 0.0%; abstaincite knows it 20.8%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
