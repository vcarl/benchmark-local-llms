# cyber-tiel-coder-35b-a3b-llamacpp: Pre-release (draft)

> Cyber-Tiel-Coder-35B-A3B on llamacpp UD-Q8_K_XL, Apple M5 Max 128GB. Pass rate 79.8% ± 5.4 (95% CI). Possible ranks 7–22 of 43 models; clearly beats 21, clearly loses to 6. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Cyber-Tiel-Coder-35B-A3B (`peculiar-ragdoll/Cyber-Tiel-Coder-35B-A3B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: UD-Q8_K_XL; temperature 0.6
- Config hash: `444e91870bf64efd696dcc3c9ac98407aafd92ae1e2f9b28222010fbfbf70821` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `95a1a9e5ef4084611e6bd9939233f2b66d6e067c`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-22T19:12:57.680Z – 2026-12-13T15:30:42.494Z

## Evidence: 1 run

- Run 1 · 2026-11-22 – 2026-12-13 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 79.8%

## Score
- Pass rate 79.8% ± 5.4 (95% CI)
- Items passed: 731/875 of the items run; core 77.4%, stretch 84.6%
- Possible ranks 7–22 of 43 models; clearly beats 21, clearly loses to 6
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 111, thinking_truncated 24, abstained 7, loop 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2040228 total, 2332 per item
- Wall time: 23153 s total, 26.5 s per item
- Generation speed: 91.1 tok/s
- Peak memory: 47.1 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 45/78 | 57.7% | 21387 | 225 | 98.4 | 44.2 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 29/48 | 60.4% | 11853 | 125 | 98.4 | 45.3 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 10/15 | 66.7% ± 34.6 | 203690 | 2338 | 88.1 | 46.4 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 36602 | 390 | 94.2 | 39.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 5/8 | 62.5% ± 43.3 | 201260 | 2283 | 88.5 | 46.4 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 8/12 | 66.7% ± 54.2 | 204187 | 2271 | 90.0 | 46.6 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 2600 | 27 | 97.7 | 44.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 14812 | 153 | 97.7 | 45.3 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 10065 | 106 | 97.8 | 46.3 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 14/26 | 53.8% ± 20.5 | 8771 | 92 | 97.6 | 46.3 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 4728 | 50 | 97.8 | 46.3 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 21/26 | 80.8% ± 22.0 | 117172 | 1269 | 92.5 | 46.3 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 47/64 | 73.4% | 408170 | 4787 | 90.9 | 47.1 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 34/36 | 94.4% | 16817 | 178 | 97.7 | 46.3 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 5433 | 57 | 97.7 | 46.3 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 16/40 | 40.0% ± 23.2 | 164050 | 1769 | 93.0 | 47.1 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 7/8 | 87.5% | 1306 | 84 | 85.8 | 46.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 873 | 10 | 97.1 | 46.6 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 8/15 | 53.3% | 309564 | 3590 | 89.8 | 47.1 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 4195 | 44 | 97.7 | 46.6 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 25/29 | 86.2% ± 27.5 | 205223 | 2240 | 91.8 | 46.6 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 312/316 | 98.7% ± 1.2 | 54559 | 721 | 96.8 | 46.6 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 8904 | 94 | 97.5 | 46.6 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 24007 | 249 | 97.5 | 46.6 |

Closed-book: abstain knows it 56.3%, makes it up 40.0%; abstaincite knows it 41.7%, makes it up 20.8%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
