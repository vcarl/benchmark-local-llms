# qwen2.5-7b-mlx: Alpha challenge set

> Qwen2.5-7B-Instruct on mlx 4bit, Apple M5 Max 128GB. Pass rate 50.3% ± 8.8 (95% CI). Possible ranks 27–38 of 39 models; clearly beats 1, clearly loses to 26. Possible ranks 1–2 of 2 configs of this model. Snapshot `b9a1f98c6930e584c08477d0b1fed301f83fd09688d743558190f276c83376aa`: Alpha challenge set, eval version 0.7, executed 2026-06-19 – 2026-11-20.

## Config
- Model: Qwen2.5-7B-Instruct (`mlx-community/Qwen2.5-7B-Instruct-4bit`)
- Runtime: mlx; versions: unknown
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · topP default · topK default · repetitionPenalty default
- Config hash: `86d55c7949a3` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfe`)
- Harness commits: `unknown`
- Samples per item: 1; submitters: local
- Executed: 2026-06-19T20:18:02.112Z – 2026-06-28T01:39:56.129Z

## Score
- Pass rate 50.3% ± 8.8 (95% CI)
- Items passed: 85/169 of the items run; core 67.1%, stretch 34.5%
- Possible ranks 27–38 of 39 models; clearly beats 1, clearly loses to 26
- Possible ranks 1–2 of 2 configs of this model
- Leaderboard: https://vcarl.com/evals/llms/alpha/leaderboard.md
- Completeness: complete; challenges 10/10, items 169/169
- Failures (sample lines): wrong 67

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone.

- Generation tokens: 27249 total, 161 per item
- Wall time: 278 s total, 1.6 s per item
- Generation speed: 98.1 tok/s
- Peak memory: 4.3 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [code](https://vcarl.com/evals/llms/alpha/challenges/code.md) | scored | 12/12 | 100.0% ± 0.0 | 931 | 10 | 94.8 | — |
| [constraint](https://vcarl.com/evals/llms/alpha/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 285 | 4 | 68.9 | — |
| [economics](https://vcarl.com/evals/llms/alpha/challenges/economics.md) | scored | 14/35 | 40.0% ± 25.0 | 2690 | 28 | 95.5 | 4.3 |
| [effect-ts](https://vcarl.com/evals/llms/alpha/challenges/effect-ts.md) | scored | 9/26 | 34.6% ± 19.6 | 471 | 8 | 59.9 | — |
| [factual](https://vcarl.com/evals/llms/alpha/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 47 | 2 | 27.2 | — |
| [financial](https://vcarl.com/evals/llms/alpha/challenges/financial.md) | scored | 8/26 | 30.8% ± 23.2 | 9896 | 98 | 100.7 | 4.3 |
| [logic](https://vcarl.com/evals/llms/alpha/challenges/logic.md) | scored | 9/10 | 90.0% ± 22.6 | 522 | 6 | 85.1 | — |
| [math](https://vcarl.com/evals/llms/alpha/challenges/math.md) | scored | 7/13 | 53.8% ± 31.4 | 529 | 7 | 80.4 | — |
| [smoke](https://vcarl.com/evals/llms/alpha/challenges/smoke.md) | scored | 3/4 | 75.0% | 504 | 5 | 105.8 | 4.2 |
| [trust](https://vcarl.com/evals/llms/alpha/challenges/trust.md) | scored | 8/26 | 30.8% ± 16.6 | 11374 | 110 | 103.2 | 4.3 |
