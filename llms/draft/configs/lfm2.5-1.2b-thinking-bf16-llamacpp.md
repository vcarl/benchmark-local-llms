# lfm2.5-1.2b-thinking-bf16-llamacpp: Pre-release (draft)

> LFM2.5-1.2B-Thinking on llamacpp BF16, Apple M5 Max 128GB. Pass rate 32.6% ± 6.5 (95% CI). Possible ranks 31–39 of 43 models; clearly beats 4, clearly loses to 30. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: LFM2.5-1.2B-Thinking (`LiquidAI/LFM2.5-1.2B-Thinking-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: BF16; temperature 0.05
- Variant (what sets it apart from the model's other rows): quant BF16 · weights c978772595ff
- Config hash: `96f4ecb0d350ec450e7dfb79db48fd965e019a4ee71c4262cef187919ab401d2` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `c978772595ff` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `5f1b9ac7d96161fee9111239ec7818ca88aa218b`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-26T15:36:06.286Z – 2026-12-29T10:05:45.127Z

## Evidence: 1 run

- Run 1 · 2026-11-26 – 2026-12-29 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 32.6%

## Score
- Pass rate 32.6% ± 6.5 (95% CI)
- Items passed: 416/875 of the items run; core 35.1%, stretch 26.2%
- Possible ranks 31–39 of 43 models; clearly beats 4, clearly loses to 30
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 321, no_answer 57, abstained 49, near_miss 28, loop 3, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1886854 total, 2156 per item
- Wall time: 10386 s total, 11.9 s per item
- Generation speed: 187.5 tok/s
- Peak memory: 11.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 37/78 | 47.4% | 88066 | 472 | 187.1 | 3.1 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 24/48 | 50.0% | 41641 | 222 | 188.4 | 2.8 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 1/15 | 6.7% ± 15.6 | 35887 | 204 | 179.8 | 3.0 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 3/13 | 23.1% | 57492 | 302 | 190.3 | 2.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 46629 | 260 | 180.3 | 2.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 1/12 | 8.3% ± 21.4 | 82647 | 450 | 183.8 | 3.0 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 13664 | 71 | 192.5 | 3.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 3/12 | 25.0% | 63517 | 333 | 190.6 | 3.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 21/35 | 60.0% ± 26.6 | 98467 | 515 | 191.6 | 4.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 2/26 | 7.7% ± 11.0 | 26909 | 140 | 193.0 | 4.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 6/12 | 50.0% | 20862 | 109 | 192.5 | 4.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 12/26 | 46.2% ± 32.2 | 153882 | 814 | 189.3 | 5.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 12/64 | 18.8% | 187738 | 1017 | 185.2 | 3.9 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 11/36 | 30.6% | 120561 | 649 | 186.1 | 6.6 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 16735 | 90 | 187.4 | 6.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 13/40 | 32.5% ± 28.5 | 95128 | 534 | 178.4 | 3.1 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 1/8 | 12.5% | 13873 | 90 | 178.5 | 7.7 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 10608 | 56 | 191.2 | 8.0 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 74258 | 414 | 179.8 | 3.0 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 37894 | 203 | 187.3 | 8.2 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 3/29 | 10.3% ± 18.8 | 155664 | 823 | 189.4 | 9.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 216/316 | 68.4% ± 7.0 | 287891 | 1795 | 191.2 | 11.7 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 2/12 | 16.7% | 58616 | 308 | 190.7 | 11.7 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 15/26 | 57.7% ± 31.6 | 98225 | 515 | 191.0 | 11.8 |

Closed-book: abstain knows it 18.8%, makes it up 6.7%; abstaincite knows it 0.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
