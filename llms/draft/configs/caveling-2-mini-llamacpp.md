# caveling-2-mini-llamacpp: Pre-release (draft)

> caveling-2-mini on llamacpp Q4_K_M, Apple M5 Max 128GB. Pass rate 90.8% ± 3.1 (95% CI). Possible ranks 1–7 of 24 models; clearly beats 17, clearly loses to 0. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: caveling-2-mini (`caveman-so/caveling-2-mini-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12774 (171527522)
- Quant: Q4_K_M; temperature 1
- Config hash: `733b9bbab7e270373694a86eb333575a83ad50c732e965354c861b43a06d9cba` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `3d4cced4cfcd02347806981a0bd18989067ee4c5`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `889aa282b0dbb20a0464f311fb8e81823b438955`, `b796b150421b1e0457f67221e9c04e36af0402d5`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-12-01T22:16:33.848Z – 2026-12-26T05:08:03.276Z

## Evidence: 2 runs, agree

- Run 1 · 2026-12-01 – 2026-12-10 · llama.cpp b12774 (171527522) · 91.3%
- Run 2 · 2026-12-25 – 2026-12-26 · llama.cpp b12774 (171527522) · 90.3%

Suites with the most changed answers:

- abstain: 56 → 55 of 78, 11 changed
- abstaincite: 39 → 33 of 48, 8 changed
- ifheld: 31 → 28 of 40, 7 changed
- toolcall: 308 → 304 of 316, 6 changed
- composite: 10 → 10 of 12, 4 changed

## Score
- Pass rate 90.8% ± 3.1 (95% CI)
- Items passed: 790.5/875 of the items run; core 89.2%, stretch 94.4%
- Possible ranks 1–7 of 24 models; clearly beats 17, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 57.5, abstained 21.5, no_answer 2.5, thinking_truncated 2, loop 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1169569 total, 1337 per item
- Wall time: 29313 s total, 33.5 s per item
- Generation speed: 42.3 tok/s
- Peak memory: 32.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 55.5/78 | 71.2% | 68089 | 1629 | 43.4 | 31.3 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 36/48 | 75.0% | 24876 | 580 | 43.8 | 32.6 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 12.5/15 | 83.3% ± 22.1 | 85202 | 2164 | 41.6 | 31.7 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 12/13 | 92.3% | 29678 | 705 | 42.3 | 30.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 5.5/8 | 68.8% ± 31.1 | 101472 | 2668 | 41.2 | 30.6 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 10/12 | 83.3% ± 21.4 | 106088 | 2516 | 42.3 | 30.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 3832 | 89 | 43.8 | 30.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 13850 | 320 | 43.7 | 31.2 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 13564 | 319 | 43.6 | 31.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 23/26 | 88.5% ± 10.4 | 29377 | 682 | 43.5 | 31.2 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 4524 | 110 | 43.8 | 31.1 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 25/26 | 96.2% ± 9.4 | 81234 | 1989 | 41.0 | 31.1 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 51/64 | 79.7% | 93704 | 2269 | 42.7 | 31.1 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 16727 | 402 | 43.5 | 31.2 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 7184 | 167 | 43.8 | 31.1 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 29.5/40 | 73.8% ± 17.6 | 104108 | 2439 | 42.9 | 31.5 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 8417 | 568 | 39.9 | 32.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1357 | 33 | 43.8 | 30.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 12.5/15 | 83.3% | 163938 | 3931 | 42.0 | 30.5 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 4937 | 116 | 43.7 | 31.0 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 28/29 | 96.6% ± 9.5 | 132064 | 3145 | 42.1 | 32.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 306/316 | 96.8% ± 3.0 | 47538 | 1821 | 43.2 | 32.3 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 6529 | 158 | 43.2 | 31.2 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 21285 | 496 | 43.6 | 31.7 |

Closed-book: abstain knows it 63.5%, makes it up 15.0%; abstaincite knows it 50.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
