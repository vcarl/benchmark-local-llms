# gemma-4-e4b-mlx: Alpha challenge set

> gemma-4-e4b-it on mlx 4bit, Apple M5 Max 128GB. Pass rate 48.5% ± 11.8 (95% CI). Possible ranks 2–3 of 3 configs of this model. This model is ranked by [gemma-4-e4b-llamacpp](https://vcarl.com/evals/llms/alpha/configs/gemma-4-e4b-llamacpp.md). Snapshot `b9a1f98c6930e584c08477d0b1fed301f83fd09688d743558190f276c83376aa`: Alpha challenge set, eval version 0.7, executed 2026-06-19 – 2026-11-20.

## Config
- Model: gemma-4-e4b-it (`mlx-community/gemma-4-e4b-it-4bit`)
- Runtime: mlx; versions: unknown
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · t0.7 · maxTokens 2048 · topP default · topK default
- Config hash: `d784c8a4561b` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfe`)
- Harness commits: `unknown`
- Samples per item: 1; submitters: local
- Executed: 2026-06-25T06:10:06.159Z – 2026-06-30T14:32:08.633Z

## Score
- Pass rate 48.5% ± 11.8 (95% CI)
- Items passed: 82/169 of the items run; core 78.0%, stretch 20.7%
- Possible ranks 2–3 of 3 configs of this model
- This model is ranked by [gemma-4-e4b-llamacpp](https://vcarl.com/evals/llms/alpha/configs/gemma-4-e4b-llamacpp.md)
- Leaderboard: https://vcarl.com/evals/llms/alpha/leaderboard.md
- Completeness: complete; challenges 10/10, items 169/169
- Failures (sample lines): execution_error 67, no_answer 2, wrong 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone.

- Generation tokens: 56425 total, 334 per item
- Wall time: 20681 s total, 122.4 s per item
- Generation speed: 117.6 tok/s
- Peak memory: 5.3 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [code](https://vcarl.com/evals/llms/alpha/challenges/code.md) | scored | 10/12 | 83.3% ± 24.7 | 10552 | 90 | 117.4 | 5.3 |
| [constraint](https://vcarl.com/evals/llms/alpha/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 4325 | 37 | 118.0 | 5.3 |
| [economics](https://vcarl.com/evals/llms/alpha/challenges/economics.md) | scored | 11/35 | 31.4% ± 27.7 | 5384 | 7282 | 117.7 | 5.3 |
| [effect-ts](https://vcarl.com/evals/llms/alpha/challenges/effect-ts.md) | scored | 13/26 | 50.0% ± 20.6 | 15218 | 129 | 118.3 | 5.3 |
| [factual](https://vcarl.com/evals/llms/alpha/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 439 | 4 | 98.3 | 5.3 |
| [financial](https://vcarl.com/evals/llms/alpha/challenges/financial.md) | scored | 1/26 | 3.8% ± 10.2 | 5682 | 6982 | 119.2 | 5.3 |
| [logic](https://vcarl.com/evals/llms/alpha/challenges/logic.md) | scored | 10/10 | 100.0% ± 0.0 | 4295 | 37 | 116.8 | 5.3 |
| [math](https://vcarl.com/evals/llms/alpha/challenges/math.md) | scored | 12/13 | 92.3% ± 16.8 | 4917 | 42 | 116.7 | 5.3 |
| [smoke](https://vcarl.com/evals/llms/alpha/challenges/smoke.md) | scored | 4/4 | 100.0% | 2094 | 18 | 117.5 | 5.3 |
| [trust](https://vcarl.com/evals/llms/alpha/challenges/trust.md) | scored | 6/26 | 23.1% ± 34.4 | 3519 | 6060 | 117.1 | 5.3 |
