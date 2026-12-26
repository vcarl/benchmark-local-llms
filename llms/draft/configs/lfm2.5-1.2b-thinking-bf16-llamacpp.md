# lfm2.5-1.2b-thinking-bf16-llamacpp: Pre-release (draft)

> LFM2.5-1.2B-Thinking on llamacpp BF16, Apple M5 Max 128GB. Partial pass rate 37.9% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: LFM2.5-1.2B-Thinking (`LiquidAI/LFM2.5-1.2B-Thinking-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90)
- Quant: BF16; temperature 0.05
- Variant (what sets it apart from the model's other rows): quant BF16 · weights c978772595ff
- Config hash: `96f4ecb0d350ec450e7dfb79db48fd965e019a4ee71c4262cef187919ab401d2` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `c978772595ff` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `5f1b9ac7d96161fee9111239ec7818ca88aa218b`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-26T15:36:06.286Z – 2026-11-26T17:38:48.692Z

## Evidence: 1 run

- Run 1 · 2026-11-26 · llama.cpp b12359 (b1b770d90) · 37.9% · 16 of 24 suites

## Score
- Partial pass rate 37.9% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 328/595 of the items run; core 40.2%, stretch 31.7%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 214, no_answer 43, near_miss 7, loop 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1234860 total, 2075 per item
- Wall time: 6812 s total, 11.4 s per item
- Generation speed: 189.9 tok/s
- Peak memory: 11.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 3/13 | 23.1% | 57492 | 302 | 190.3 | 2.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 13664 | 71 | 192.5 | 3.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 3/12 | 25.0% | 63517 | 333 | 190.6 | 3.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 21/35 | 60.0% ± 26.6 | 98467 | 515 | 191.6 | 4.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 2/26 | 7.7% ± 11.0 | 26909 | 140 | 193.0 | 4.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 6/12 | 50.0% | 20862 | 109 | 192.5 | 4.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 12/26 | 46.2% ± 32.2 | 153882 | 814 | 189.3 | 5.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 11/36 | 30.6% | 120561 | 649 | 186.1 | 6.6 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 16735 | 90 | 187.4 | 6.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 1/8 | 12.5% | 13873 | 90 | 178.5 | 7.7 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 10608 | 56 | 191.2 | 8.0 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 37894 | 203 | 187.3 | 8.2 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 3/29 | 10.3% ± 18.8 | 155664 | 823 | 189.4 | 9.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 216/316 | 68.4% ± 7.0 | 287891 | 1795 | 191.2 | 11.7 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 2/12 | 16.7% | 58616 | 308 | 190.7 | 11.7 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 15/26 | 57.7% ± 31.6 | 98225 | 515 | 191.0 | 11.8 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
