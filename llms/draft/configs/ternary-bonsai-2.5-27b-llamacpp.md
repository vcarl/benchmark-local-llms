# ternary-bonsai-2.5-27b-llamacpp: Pre-release (draft)

> Ternary-Bonsai-2.5-27B on llamacpp Q2_0, Apple M5 Max 128GB. Pass rate 78.1% ± 6.7 (95% CI). Possible ranks 7–20 of 43 models; clearly beats 23, clearly loses to 6. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Ternary-Bonsai-2.5-27B (`prism-ml/Ternary-Bonsai-2.5-27B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q2_0; temperature 1
- Config hash: `9988ef3cb0afd4669efb813aa29b391a5384076c57ba26541be856bdfb356f1f` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `20c052ee1f43470a575e9271faeab4c792ec342f`, `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `7e60142b7ae5a7417a91788132f411591e208610`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `b71ff506680ace7cc6ad8e122366d3fd7ab24318`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-25T19:23:41.113Z – 2026-12-10T08:48:07.903Z

## Evidence: 1 run

- Run 1 · 2026-11-26 – 2026-12-10 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 78.1%

## Score
- Pass rate 78.1% ± 6.7 (95% CI)
- Items passed: 743/875 of the items run; core 77.3%, stretch 81.7%
- Possible ranks 7–20 of 43 models; clearly beats 23, clearly loses to 6
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 58, thinking_truncated 36, abstained 32, loop 3, no_answer 2, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2730774 total, 3121 per item
- Wall time: 71143 s total, 81.3 s per item
- Generation speed: 39.7 tok/s
- Peak memory: 28.3 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 51/78 | 65.4% | 79311 | 2496 | 42.4 | 26.9 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 23/48 | 47.9% | 42735 | 1011 | 42.7 | 27.4 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 9/15 | 60.0% ± 22.9 | 187600 | 4989 | 38.4 | 27.0 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 100114 | 2522 | 39.8 | 25.3 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 1/8 | 12.5% ± 29.6 | 249912 | 6682 | 37.6 | 27.0 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 6/12 | 50.0% ± 46.9 | 251649 | 6479 | 38.9 | 27.0 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 6283 | 142 | 44.8 | 26.7 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 21399 | 484 | 44.4 | 26.7 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 16800 | 388 | 44.4 | 26.7 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 13/26 | 50.0% ± 20.6 | 67169 | 1640 | 41.1 | 26.7 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 7492 | 188 | 41.6 | 26.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 23/26 | 88.5% ± 28.2 | 193916 | 4940 | 39.3 | 27.4 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 48/64 | 75.0% | 334865 | 8604 | 41.7 | 27.8 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 25795 | 627 | 42.7 | 24.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 6211 | 147 | 43.2 | 24.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 30/40 | 75.0% ± 16.7 | 282510 | 6908 | 41.0 | 27.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 18716 | 776 | 35.7 | 27.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1460 | 41 | 39.2 | 27.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 5/15 | 33.3% | 445035 | 11613 | 38.4 | 28.3 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 12618 | 303 | 42.3 | 27.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 25/29 | 86.2% ± 38.0 | 242426 | 6225 | 39.0 | 27.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 315/316 | 99.7% ± 0.6 | 82567 | 2601 | 42.2 | 27.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 8613 | 217 | 41.7 | 27.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 45578 | 1119 | 41.1 | 27.8 |

Closed-book: abstain knows it 45.8%, makes it up 0.0%; abstaincite knows it 0.0%, makes it up 4.2%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
