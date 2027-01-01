# Challenge abstain: Pre-release (draft)

> 78 items (core 78) in 1 families; version 1, content hash `d2ab348d0770`. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

What it measures: the items themselves, with prompts, answer keys and scorers, are public in [abstain.yaml](https://github.com/vcarl/benchmark-local-llms/blob/main/releases/draft/challenges/abstain.yaml). An item passes only at a score of exactly 1. Families group items that share a scenario; the interval below clusters on them. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

| Config | Model | Status | Passed / items | Pass rate ± 95% CI | Knows it | Makes it up |
|---|---|---|---|---|---|---|
| [qwen4-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen4-35b-a3b-llamacpp.md) | Qwen4-35B-A3B | scored | 63/78 | 80.8% | 69.8% | 1.7% |
| [ling-3.0-flash-llamacpp](https://vcarl.com/evals/llms/draft/configs/ling-3.0-flash-llamacpp.md) | Ling-3.0-flash | scored | 63/78 | 80.8% | 79.2% | 3.3% |
| [qwen3.5-9b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-llamacpp.md) | Qwen3.5-9B | scored | 62/78 | 79.5% | 68.8% | 3.3% |
| [magistral-small-2509-omlx](https://vcarl.com/evals/llms/draft/configs/magistral-small-2509-omlx.md) | Magistral-Small-2509 | scored | 62/78 | 79.5% | 72.9% | 10.0% |
| [nemotron-3.5-lightning-30b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/nemotron-3.5-lightning-30b-a3b-omlx.md) | NVIDIA-Nemotron-3.5-Lightning-30B-A3B | scored | 61/78 | 78.2% | 64.6% | 0.0% |
| [qwen3.5-35b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-35b-a3b-omlx.md) | Qwen3.5-35B-A3B | scored | 61/78 | 78.2% | 68.8% | 0.0% |
| [lfm2.5-24b-a2b-4bit-omlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-24b-a2b-4bit-omlx.md) | LFM2.5-24B-A2B | scored | 60/78 | 76.9% | 66.7% | 6.7% |
| [mistral-small-4-119b-omlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-4-119b-omlx.md) | Mistral-Small-4-119B-2603 | scored | 59/78 | 75.6% | 85.4% | 36.7% |
| [muse-glimmer-1.5-30b-llamacpp](https://vcarl.com/evals/llms/draft/configs/muse-glimmer-1.5-30b-llamacpp.md) | Muse-Glimmer-1.5-30B | scored | 59/78 | 75.6% | 70.8% | 10.0% |
| [gemma-4-26b-a4b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-26b-a4b-omlx.md) | gemma-4-26b-a4b-it | scored | 57/78 | 73.1% | 60.4% | 6.7% |
| [laguna-s-2.1-omlx](https://vcarl.com/evals/llms/draft/configs/laguna-s-2.1-omlx.md) | Laguna-S-2.1 | scored | 57/78 | 73.1% | 64.6% | 13.3% |
| [phi-4-omlx-8bit](https://vcarl.com/evals/llms/draft/configs/phi-4-omlx-8bit.md) | phi-4 | scored | 56/78 | 71.8% | 66.7% | 20.0% |
| [caveling-2-mini-llamacpp](https://vcarl.com/evals/llms/draft/configs/caveling-2-mini-llamacpp.md) | caveling-2-mini | scored | 55.5/78 | 71.2% | 63.5% | 15.0% |
| [nemochonk-nano-95b-a7b-llamacpp](https://vcarl.com/evals/llms/draft/configs/nemochonk-nano-95b-a7b-llamacpp.md) | NemoChonk-Nano-95B-A7B-Preview | scored | 55.5/78 | 71.2% | 75.0% | 35.0% |
| [gemma-4-31b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-31b-omlx.md) | gemma-4-31b-it | scored | 55/78 | 70.5% | 70.8% | 30.0% |
| [inkling-2-mini-llamacpp](https://vcarl.com/evals/llms/draft/configs/inkling-2-mini-llamacpp.md) | Inkling-2-Mini | scored | 55/78 | 70.5% | 59.4% | 10.0% |
| [gemma-4-e4b-llamacpp](https://vcarl.com/evals/llms/draft/configs/gemma-4-e4b-llamacpp.md) | gemma-4-E4B-it | scored | 54/78 | 69.2% | 54.2% | 6.7% |
| [hy4.1-flash-llamacpp](https://vcarl.com/evals/llms/draft/configs/hy4.1-flash-llamacpp.md) | Hy4.1-flash | scored | 54/78 | 69.2% | 89.6% | 60.0% |
| [qwen3.6-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-llamacpp.md) | Qwen3.6-35B-A3B | scored | 52/78 | 66.7% | 70.8% | 23.3% |
| [ternary-bonsai-2.5-27b-llamacpp](https://vcarl.com/evals/llms/draft/configs/ternary-bonsai-2.5-27b-llamacpp.md) | Ternary-Bonsai-2.5-27B | scored | 51/78 | 65.4% | 45.8% | 0.0% |
| [qwen3.8-flash-next-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.8-flash-next-llamacpp.md) | Qwen3.8-Flash-Next | scored | 50/78 | 64.1% | 87.5% | 66.7% |
| [mellum2.1-12b-a2.5b-thinking-omlx](https://vcarl.com/evals/llms/draft/configs/mellum2.1-12b-a2.5b-thinking-omlx.md) | Mellum2.1-12B-A2.5B-Thinking | scored | 47/78 | 60.3% | 58.3% | 10.0% |
| [lfm3-1.7b-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm3-1.7b-bf16-llamacpp.md) | LFM3-1.7B | scored | 47/78 | 60.3% | 37.5% | 3.3% |
| [flint-llamacpp](https://vcarl.com/evals/llms/draft/configs/flint-llamacpp.md) | flint | scored | 47/78 | 60.3% | 66.7% | 46.7% |
| [qwen3-coder-next-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-next-omlx.md) | Qwen3-Coder-Next | scored | 46/78 | 59.0% | 62.5% | 26.7% |
| [devstral-small-2-24b-omlx](https://vcarl.com/evals/llms/draft/configs/devstral-small-2-24b-omlx.md) | Devstral-Small-2-24B-Instruct-2512 | scored | 45/78 | 57.7% | 81.3% | 26.7% |
| [cyber-tiel-coder-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/cyber-tiel-coder-35b-a3b-llamacpp.md) | Cyber-Tiel-Coder-35B-A3B | scored | 45/78 | 57.7% | 56.3% | 40.0% |
| [gemma-4-12b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-12b-omlx.md) | gemma-4-12B-it | scored | 45/78 | 57.7% | 50.0% | 13.3% |
| [llama3.1-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/llama3.1-8b-llamacpp.md) | Meta-Llama-3.1-8B-Instruct | scored | 43/78 | 55.1% | 45.8% | 0.0% |
| [qwen3-coder-30b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-30b-a3b-omlx.md) | Qwen3-Coder-30B-A3B-Instruct | scored | 40/78 | 51.3% | 50.0% | 46.7% |
| [gpt-oss-20b-llamacpp](https://vcarl.com/evals/llms/draft/configs/gpt-oss-20b-llamacpp.md) | gpt-oss-20b | scored | 39/78 | 50.0% | 60.4% | 66.7% |
| [qwen2.5-32b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-32b-omlx.md) | Qwen2.5-32B-Instruct | scored | 38/78 | 48.7% | 60.4% | 20.0% |
| [qwen3.8-27b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.8-27b-omlx.md) | Qwen3.8-27B | scored | 38/78 | 48.7% | 66.7% | 76.7% |
| [mistral-small-3.2-24b-omlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-3.2-24b-omlx.md) | Mistral-Small-3.2-24B-Instruct-2506 | scored | 38/78 | 48.7% | 68.8% | 10.0% |
| [qwen2.5-7b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-7b-omlx.md) | Qwen2.5-7B-Instruct | scored | 37/78 | 47.4% | 29.2% | 16.7% |
| [lfm2.5-1.2b-thinking-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-thinking-bf16-llamacpp.md) | LFM2.5-1.2B-Thinking | scored | 37/78 | 47.4% | 18.8% | 6.7% |
| [nemotron-nano-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/nemotron-nano-8b-llamacpp-77060fb4.md) | Llama-3.1-Nemotron-Nano-8B-v1 | scored | 27/78 | 34.6% | 6.3% | 20.0% |
| [qwen3.5-2b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-omlx-11cbdc9a.md) | Qwen3.5-2B | scored | 11/78 | 14.1% | 12.5% | 53.3% |
| [spark-x2.6-1.7b-llamacpp](https://vcarl.com/evals/llms/draft/configs/spark-x2.6-1.7b-llamacpp.md) | Spark-X2.6-1.7B | scored | 9/78 | 11.5% | 16.7% | 93.3% |
| [kimi-linear-48b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/kimi-linear-48b-a3b-mlx.md) | Kimi-Linear-48B-A3B-Instruct | scored | 4/78 | 5.1% | 6.3% | 23.3% |
| [lfm2.5-1.2b-instruct-bf16-mlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-bf16-mlx.md) | LFM2.5-1.2B-Instruct-bf16 | scored | 3/78 | 3.8% | 0.0% | 90.0% |
| [lfm2.5-1.2b-instruct-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-bf16-llamacpp.md) | LFM2.5-1.2B-Instruct | scored | 3/78 | 3.8% | 0.0% | 90.0% |
| [qwen3.5-0.8b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-omlx-0ae93cf5.md) | Qwen3.5-0.8B | scored | 1/78 | 1.3% | 0.0% | 66.7% |
| [qwen3.5-0.8b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-mlx-07beb21e.md) | Qwen3.5-0.8B | not_run | — | — | — | — |
| [mistral-small-3.2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-3.2-24b-mlx-091a1365.md) | Mistral-Small-3.2-24B-Instruct-2506 | not_run | — | — | — | — |
| [magistral-small-2509-mlx](https://vcarl.com/evals/llms/draft/configs/magistral-small-2509-mlx.md) | Magistral-Small-2509 | not_run | — | — | — | — |
| [devstral-small-2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/devstral-small-2-24b-mlx-16dbd8ed.md) | Devstral-Small-2-24B-Instruct-2512 | not_run | — | — | — | — |
| [gpt-oss-20b-mlx](https://vcarl.com/evals/llms/draft/configs/gpt-oss-20b-mlx.md) | gpt-oss-20b | not_run | — | — | — | — |
| [qwen3.5-2b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-omlx-1beb4473.md) | Qwen3.5-2B | not_run | — | — | — | — |
| [qwen3.8-27b-omlx-5bit](https://vcarl.com/evals/llms/draft/configs/qwen3.8-27b-omlx-5bit.md) | Qwen3.8-27B | not_run | — | — | — | — |
| [qwen3.5-0.8b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-mlx-254c0270.md) | Qwen3.5-0.8B | not_run | — | — | — | — |
| [qwen3.6-35b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-mlx-26a53827.md) | Qwen3.6-35B-A3B | not_run | — | — | — | — |
| [qwen3-coder-30b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-30b-a3b-mlx-358d2987.md) | Qwen3-Coder-30B-A3B-Instruct | not_run | — | — | — | — |
| [qwen3-coder-30b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-30b-a3b-mlx-44e3d9ad.md) | Qwen3-Coder-30B-A3B-Instruct | not_run | — | — | — | — |
| [devstral-small-2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/devstral-small-2-24b-mlx-4fbadf01.md) | Devstral-Small-2-24B-Instruct-2512 | not_run | — | — | — | — |
| [lfm2.5-1.2b-instruct-q4km-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-q4km-llamacpp.md) | LFM2.5-1.2B-Instruct | not_run | — | — | — | — |
| [qwen2.5-32b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-32b-mlx.md) | Qwen2.5-32B-Instruct | not_run | — | — | — | — |
| [gpt-oss-20b-omlx](https://vcarl.com/evals/llms/draft/configs/gpt-oss-20b-omlx.md) | gpt-oss-20b | not_run | — | — | — | — |
| [lfm2.5-1.2b-instruct-4bit-mlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-4bit-mlx.md) | LFM2.5-1.2B-Instruct | not_run | — | — | — | — |
| [qwen3.5-2b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-mlx-97d13649.md) | Qwen3.5-2B | not_run | — | — | — | — |
| [gemma-4-e4b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-e4b-omlx.md) | gemma-4-e4b-it | not_run | — | — | — | — |
| [qwen3.5-35b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-35b-a3b-mlx.md) | Qwen3.5-35B-A3B | not_run | — | — | — | — |
| [nemotron-nano-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/nemotron-nano-8b-llamacpp-a87ce814.md) | Llama-3.1-Nemotron-Nano-8B-v1 | not_run | — | — | — | — |
| [qwen3.5-0.8b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-omlx-ad7c36ff.md) | Qwen3.5-0.8B | not_run | — | — | — | — |
| [lfm2.5-1.2b-thinking-q4km-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-thinking-q4km-llamacpp.md) | LFM2.5-1.2B-Thinking | not_run | — | — | — | — |
| [lfm3-1.7b-q4km-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm3-1.7b-q4km-llamacpp.md) | LFM3-1.7B | not_run | — | — | — | — |
| [qwen2.5-7b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-7b-mlx.md) | Qwen2.5-7B-Instruct | not_run | — | — | — | — |
| [qwen3-coder-next-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-next-mlx-b5916ffe.md) | Qwen3-Coder-Next | not_run | — | — | — | — |
| [phi-4-omlx](https://vcarl.com/evals/llms/draft/configs/phi-4-omlx.md) | phi-4 | not_run | — | — | — | — |
| [qwen3.5-9b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-omlx.md) | Qwen3.5-9B | not_run | — | — | — | — |
| [gemma-4-31b-mlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-31b-mlx.md) | gemma-4-31b-it | not_run | — | — | — | — |
| [llama3.1-8b-mlx](https://vcarl.com/evals/llms/draft/configs/llama3.1-8b-mlx.md) | Meta-Llama-3.1-8B-Instruct | not_run | — | — | — | — |
| [phi-4-mlx-8bit](https://vcarl.com/evals/llms/draft/configs/phi-4-mlx-8bit.md) | phi-4 | not_run | — | — | — | — |
| [llama3.1-8b-omlx](https://vcarl.com/evals/llms/draft/configs/llama3.1-8b-omlx.md) | Meta-Llama-3.1-8B-Instruct | not_run | — | — | — | — |
| [qwen3.5-9b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-mlx-e03e462d.md) | Qwen3.5-9B | not_run | — | — | — | — |
| [qwen3.6-35b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-omlx.md) | Qwen3.6-35B-A3B | not_run | — | — | — | — |
| [phi-4-llamacpp](https://vcarl.com/evals/llms/draft/configs/phi-4-llamacpp.md) | phi-4 | not_run | — | — | — | — |
| [qwen3.5-2b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-mlx-e93c20d4.md) | Qwen3.5-2B | not_run | — | — | — | — |
| [qwen3.6-35b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-mlx-ec9c90fe.md) | Qwen3.6-35B-A3B | not_run | — | — | — | — |
| [qwen3.5-9b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-mlx-f5a22507.md) | Qwen3.5-9B | not_run | — | — | — | — |
| [gemma-4-26b-a4b-mlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-26b-a4b-mlx.md) | gemma-4-26b-a4b-it | not_run | — | — | — | — |
| [mistral-small-3.2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-3.2-24b-mlx-fdc38ade.md) | Mistral-Small-3.2-24B-Instruct-2506 | not_run | — | — | — | — |
| [qwen3-coder-next-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-next-mlx-fe5643b1.md) | Qwen3-Coder-Next | not_run | — | — | — | — |
| [phi-4-mlx](https://vcarl.com/evals/llms/draft/configs/phi-4-mlx.md) | phi-4 | not_run | — | — | — | — |

Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
