# lfm2.5-1.2b-instruct-bf16-llamacpp: Pre-release (draft)

> LFM2.5-1.2B-Instruct on llamacpp BF16, Apple M5 Max 128GB. Pass rate 20.4% ± 5.7 (95% CI). Possible ranks 37–42 of 43 models; clearly beats 1, clearly loses to 36. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: LFM2.5-1.2B-Instruct (`LiquidAI/LFM2.5-1.2B-Instruct-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: BF16; temperature 0.1
- Variant (what sets it apart from the model's other rows): quant BF16 · weights 3d80914b903c
- Config hash: `295223476e2f1e73b6354dda55cb5b9f5f3be66f715757621cd7c3bdd37d6d46` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `3d80914b903c` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `e77223a`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T23:02:12.916Z – 2026-12-29T08:53:00.110Z

## Evidence: 1 run

- Run 1 · 2026-11-20 – 2026-12-29 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 20.4%

## Score
- Pass rate 20.4% ± 5.7 (95% CI)
- Items passed: 257/875 of the items run; core 26.6%, stretch 12.7%
- Possible ranks 37–42 of 43 models; clearly beats 1, clearly loses to 36
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 498, near_miss 46, abstained 34, no_answer 32, length_cutoff 8

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 142317 total, 163 per item
- Wall time: 814 s total, 0.9 s per item
- Generation speed: 189.6 tok/s
- Peak memory: 6.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 3/78 | 3.8% | 1646 | 10 | 184.3 | 3.1 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 24/48 | 50.0% | 535 | 4 | 183.2 | 3.1 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 814 | 9 | 178.3 | 3.1 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 1844 | 10 | 190.9 | 3.0 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 2951 | 18 | 185.3 | 3.1 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 590 | 4 | 186.9 | 3.1 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 355 | 2 | 190.8 | 3.1 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 1/12 | 8.3% | 14620 | 76 | 192.3 | 3.2 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 6/35 | 17.1% ± 14.0 | 2553 | 14 | 191.8 | 3.3 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 5/26 | 19.2% ± 16.2 | 495 | 3 | 189.9 | 3.3 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 6/12 | 50.0% | 1143 | 6 | 191.5 | 3.3 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 6/26 | 23.1% ± 21.4 | 15163 | 80 | 192.1 | 3.4 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 3/64 | 4.7% | 37813 | 205 | 187.7 | 3.6 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 3/36 | 8.3% | 2503 | 14 | 191.9 | 3.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 8/12 | 66.7% | 885 | 5 | 191.3 | 3.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 12/40 | 30.0% ± 36.0 | 7961 | 43 | 187.2 | 3.2 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 31 | 13 | 167.5 | 3.6 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 5/13 | 38.5% ± 30.6 | 509 | 3 | 190.7 | 3.6 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 12255 | 67 | 186.8 | 3.2 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 1/9 | 11.1% | 303 | 2 | 190.4 | 3.6 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 161 | 2 | 188.1 | 4.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 152/316 | 48.1% ± 9.8 | 20818 | 137 | 190.8 | 6.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 1/12 | 8.3% | 784 | 4 | 192.2 | 6.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 10/26 | 38.5% ± 24.2 | 15585 | 82 | 191.9 | 6.6 |

Closed-book: abstain knows it 0.0%, makes it up 90.0%; abstaincite knows it 0.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
