# qwen3.5-35b-a3b-omlx: Pre-release (draft)

> Qwen3.5-35B-A3B on omlx 4bit, Apple M5 Max 128GB. Pass rate 60.6% ± 11.3 (95% CI), rank 12 of 81, tier 4. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: Qwen3.5-35B-A3B (`mlx-community/Qwen3.5-35B-A3B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · chatTemplateKwargs default
- Config hash: `d7e9c087bb7eda9189a44328f573c0546a2f43ee7a5bbe3c345b58ff09e50021` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `8f6814c6c5887b2106b9c81cc9408b84f6556ae4`
- Samples per item: 1; submitters: local
- Executed: 2026-11-23T23:10:31.587Z – 2026-11-24T03:14:40.585Z

## Score
- Pass rate: 60.6% ± 11.3 (557/875 items); core 58.9%, stretch 67.3%
- Rank 12 of 81, tier 4 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines): wrong 28, thinking_truncated 7, loop 2, length_cutoff 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 1708679 total, 2872 per item
- Wall time: 13738 s total, 23.1 s per item
- Generation speed: 130.7 tok/s
- Peak memory: 9.1 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | 0/78 | 0.0% | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | 0/48 | 0.0% | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | 0/15 | 0.0% ± 0.0 | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 42530 | 316 | 136.3 | 9.0 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | 0/8 | 0.0% ± 0.0 | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | 0/12 | 0.0% ± 0.0 | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 29207 | 210 | 141.2 | 9.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 120312 | 919 | 131.5 | 9.0 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 110299 | 821 | 136.0 | 9.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 17/26 | 65.4% ± 19.6 | 89998 | 651 | 139.7 | 9.0 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 41693 | 300 | 140.9 | 9.0 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 20/26 | 76.9% ± 28.4 | 384623 | 3106 | 124.2 | 9.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | 0/64 | 0.0% | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 127960 | 974 | 133.3 | 9.0 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 38471 | 377 | 133.0 | 9.0 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | 0/40 | 0.0% ± 0.0 | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 8630 | 117 | 116.6 | 9.1 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 8274 | 61 | 143.5 | 9.1 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | 0/15 | 0.0% | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 52970 | 409 | 130.4 | 9.1 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 20/29 | 69.0% ± 52.8 | 349708 | 3046 | 126.3 | 9.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 308/316 | 97.5% ± 1.7 | 93400 | 825 | 144.5 | 9.1 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 35726 | 263 | 138.4 | 9.1 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 25/26 | 96.2% ± 8.9 | 174878 | 1343 | 131.1 | 9.1 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
