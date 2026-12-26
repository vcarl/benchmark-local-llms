# phi-4-omlx-8bit: Pre-release (draft)

> phi-4 on omlx 8bit, Apple M5 Max 128GB. Pass rate 48.6% ± 7.1 (95% CI). Possible ranks 22–24 of 24 models; clearly beats 0, clearly loses to 21. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: phi-4 (`mlx-community/phi-4-8bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 8bit; temperature 0
- Variant (what sets it apart from the model's other rows): runtime omlx · t0
- Config hash: `9c7f731676afc6c5552b4daab6e79c1948fa45f617c10a0970927e4572bee4ac` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `3118b7b44ba9ef5056f99339e4d1bd2628bd791d`, `37f9f14`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `b71ff506680ace7cc6ad8e122366d3fd7ab24318`, `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T05:47:11.416Z – 2026-12-12T21:40:16.510Z

## Evidence: 1–2 runs, agree

- Run 1 · 2026-11-19 – 2026-12-12 · omlx 0.6.3, omlx 0.8.5 · 48.6%
- Run 2 · 2026-11-27 · omlx 0.6.3 · 37.5% · 1 of 24 suites

## Score
- Pass rate 48.6% ± 7.1 (95% CI)
- Items passed: 584/875 of the items run; core 58.6%, stretch 30.4%
- Possible ranks 22–24 of 24 models; clearly beats 0, clearly loses to 21
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 274, abstained 9, context_exceeded 2, execution_error 2, near_miss 2, length_cutoff 1, loop 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 176410 total, 202 per item
- Wall time: 5797 s total, 6.6 s per item
- Generation speed: 33.0 tok/s
- Peak memory: 15.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 56/78 | 71.8% | 1110 | 42 | 33.1 | 14.9 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 32/48 | 66.7% | 1611 | 51 | 34.4 | 14.9 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 7084 | 334 | 32.7 | 15.0 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 4/13 | 30.8% | 1588 | 63 | 25.2 | 15.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 14683 | 451 | 33.4 | 15.1 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 1/12 | 8.3% ± 21.4 | 8351 | 244 | 34.6 | 15.2 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 606 | 19 | 32.0 | 15.2 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 8/12 | 66.7% | 4282 | 125 | 35.3 | 15.3 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 18/35 | 51.4% ± 19.9 | 5169 | 156 | 33.5 | 15.3 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 10/26 | 38.5% ± 20.0 | 733 | 25 | 29.0 | 15.3 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 1129 | 54 | 21.1 | 15.3 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 11/26 | 42.3% ± 15.9 | 11560 | 345 | 33.6 | 15.3 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 43/64 | 67.2% | 22012 | 679 | 33.7 | 15.3 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 21/36 | 58.3% | 6638 | 202 | 35.1 | 15.4 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 8/12 | 66.7% | 2406 | 93 | 25.8 | 15.3 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 7/40 | 17.5% ± 22.1 | 23821 | 714 | 33.6 | 15.3 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 3/8 | 37.5% | 89 | 21 | 5.5 | 15.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 9/13 | 69.2% ± 29.0 | 733 | 23 | 33.7 | 15.4 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 2/15 | 13.3% | 12207 | 374 | 33.5 | 15.3 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 596 | 27 | 21.9 | 15.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 5/29 | 17.2% ± 20.5 | 6188 | 186 | 33.8 | 15.4 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 288/316 | 91.1% ± 5.1 | 26147 | 980 | 35.6 | 15.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 8/12 | 66.7% | 6534 | 257 | 25.4 | 15.3 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 21/26 | 80.8% ± 21.3 | 11133 | 333 | 33.6 | 15.5 |

Closed-book: abstain knows it 66.7%, makes it up 20.0%; abstaincite knows it 41.7%, makes it up 8.3%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
