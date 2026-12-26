# gemma-4-12b-omlx: Pre-release (draft)

> gemma-4-12B-it on omlx 4bit, Apple M5 Max 128GB. Pass rate 69.3% ± 7.1 (95% CI). Possible ranks 11–22 of 24 models; clearly beats 2, clearly loses to 10. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: gemma-4-12B-it (`lmstudio-community/gemma-4-12B-it-MLX-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Config hash: `944415eb41833c4b7ee468d0d2ca8a591d29a6498586c97c3aa00d07222b554f` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `202a47057293316973f92bb38f36eba91d203de5`, `5653c862687d7fcb57406a72dd5cc3d3e715eccb`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-24T11:07:02.601Z – 2026-12-12T03:18:39.144Z

## Evidence: 1 run

- Run 1 · 2026-11-24 – 2026-12-12 · omlx 0.6.3, omlx 0.8.5 · 69.3%

## Score
- Pass rate 69.3% ± 7.1 (95% CI)
- Items passed: 695/875 of the items run; core 72.6%, stretch 64.3%
- Possible ranks 11–22 of 24 models; clearly beats 2, clearly loses to 10
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 84, thinking_truncated 32, loop 31, abstained 30, length_cutoff 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 3821957 total, 4368 per item
- Wall time: 70923 s total, 81.1 s per item
- Generation speed: 59.9 tok/s
- Peak memory: 11.1 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 45/78 | 57.7% | 79134 | 2360 | 62.9 | 8.0 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 23/48 | 47.9% | 43935 | 694 | 64.1 | 8.5 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 4/15 | 26.7% ± 22.6 | 287639 | 4881 | 59.6 | 9.6 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 10/13 | 76.9% | 86327 | 1470 | 59.0 | 8.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 129076 | 2970 | 59.6 | 9.6 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 3/12 | 25.0% ± 43.9 | 222386 | 4219 | 60.2 | 9.6 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 18611 | 308 | 61.2 | 8.3 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 167971 | 2850 | 59.2 | 8.6 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 34/35 | 97.1% ± 6.0 | 64756 | 1416 | 61.5 | 8.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 18/26 | 69.2% ± 19.0 | 73175 | 1319 | 60.4 | 9.7 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 10900 | 179 | 62.7 | 9.7 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 17/26 | 65.4% ± 33.4 | 260053 | 4798 | 59.3 | 11.1 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 49/64 | 76.6% | 797090 | 13821 | 60.2 | 9.6 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 35/36 | 97.2% | 79863 | 1333 | 61.2 | 11.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 42626 | 696 | 61.8 | 11.1 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 22/40 | 55.0% ± 24.0 | 250943 | 5415 | 59.8 | 9.6 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 45389 | 913 | 56.7 | 11.1 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 7014 | 113 | 64.3 | 11.1 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 6/15 | 40.0% | 411906 | 7006 | 59.1 | 9.6 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 38148 | 1050 | 60.8 | 8.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 17/29 | 58.6% ± 54.4 | 394577 | 7592 | 58.8 | 11.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 309/316 | 97.8% ± 2.6 | 135182 | 2595 | 60.9 | 11.1 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 11/12 | 91.7% | 33702 | 558 | 61.4 | 11.1 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 21/26 | 80.8% ± 21.3 | 141554 | 2364 | 60.3 | 11.1 |

Closed-book: abstain knows it 50.0%, makes it up 13.3%; abstaincite knows it 0.0%, makes it up 4.2%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
