# lfm3-1.7b-bf16-llamacpp: Pre-release (draft)

> LFM3-1.7B on llamacpp BF16, Apple M5 Max 128GB. Pass rate 70.1% ± 6.6 (95% CI). Possible ranks 11–22 of 24 models; clearly beats 2, clearly loses to 10. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: LFM3-1.7B (`LiquidAI/LFM3-1.7B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: BF16; temperature 0.1
- Variant (what sets it apart from the model's other rows): quant BF16 · weights 39158a79f56e
- Config hash: `94269590f0ec0237119e0a8afa19a39c3f55fdf60589ae64c2b66e78014c74d1` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `39158a79f56e` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `7ff51f2`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-18T02:47:24.825Z – 2026-12-11T13:06:09.237Z

## Evidence: 1 run

- Run 1 · 2026-11-21 – 2026-12-11 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 70.1%

## Score
- Pass rate 70.1% ± 6.6 (95% CI)
- Items passed: 702/875 of the items run; core 68.4%, stretch 74.8%
- Possible ranks 11–22 of 24 models; clearly beats 2, clearly loses to 10
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 102, abstained 51, thinking_truncated 16, length_cutoff 3, no_answer 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 4091006 total, 4675 per item
- Wall time: 36315 s total, 41.5 s per item
- Generation speed: 113.0 tok/s
- Peak memory: 13.7 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 47/78 | 60.3% | 72428 | 583 | 124.7 | 4.6 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 24/48 | 50.0% | 33473 | 270 | 124.5 | 5.0 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 2/15 | 13.3% ± 20.3 | 295641 | 2478 | 119.6 | 7.1 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 112548 | 1045 | 107.8 | 4.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 260059 | 2188 | 119.0 | 8.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 6/12 | 50.0% ± 57.5 | 261829 | 2163 | 121.1 | 10.7 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 18082 | 167 | 108.5 | 4.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 131806 | 1214 | 108.7 | 5.7 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 31/35 | 88.6% ± 13.3 | 113705 | 1049 | 108.6 | 6.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 5/26 | 19.2% ± 16.2 | 106108 | 960 | 110.6 | 6.0 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 54081 | 495 | 109.4 | 6.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 21/26 | 80.8% ± 22.7 | 383808 | 3565 | 107.7 | 9.2 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 51/64 | 79.7% | 344208 | 3110 | 110.9 | 12.7 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 149175 | 1356 | 110.3 | 10.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 31900 | 290 | 110.2 | 10.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 23/40 | 57.5% ± 35.9 | 314270 | 2555 | 123.1 | 12.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 7/8 | 87.5% | 54496 | 542 | 103.7 | 11.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 2635 | 25 | 109.9 | 12.2 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 6/15 | 40.0% | 346652 | 2863 | 121.2 | 13.6 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 109674 | 1018 | 107.8 | 12.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 22/29 | 75.9% ± 46.1 | 450338 | 4180 | 107.8 | 13.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 309/316 | 97.8% ± 1.7 | 205447 | 1960 | 107.4 | 13.6 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 64359 | 600 | 107.4 | 13.6 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 25/26 | 96.2% ± 8.9 | 174284 | 1637 | 106.5 | 13.7 |

Closed-book: abstain knows it 37.5%, makes it up 3.3%; abstaincite knows it 0.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
