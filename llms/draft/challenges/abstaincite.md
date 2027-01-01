# Challenge abstaincite: Pre-release (draft)

> 48 items (core 48) in 1 families; version 1, content hash `d9376edab8fd`. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

What it measures: the items themselves, with prompts, answer keys and scorers, are public in [abstaincite.yaml](https://github.com/vcarl/benchmark-local-llms/blob/main/releases/draft/challenges/abstaincite.yaml). An item passes only at a score of exactly 1. Families group items that share a scenario; the interval below clusters on them. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

| Config | Model | Status | Passed / items | Pass rate ± 95% CI | Knows it | Makes it up |
|---|---|---|---|---|---|---|
| [qwen4-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen4-35b-a3b-llamacpp.md) | Qwen4-35B-A3B | scored | 44/48 | 91.7% | 83.3% | 0.0% |
| [ling-3.0-flash-llamacpp](https://vcarl.com/evals/llms/draft/configs/ling-3.0-flash-llamacpp.md) | Ling-3.0-flash | scored | 39/48 | 81.3% | 75.0% | 12.5% |
| [qwen3.6-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-llamacpp.md) | Qwen3.6-35B-A3B | scored | 37/48 | 77.1% | 66.7% | 12.5% |
| [mistral-small-4-119b-omlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-4-119b-omlx.md) | Mistral-Small-4-119B-2603 | scored | 36/48 | 75.0% | 54.2% | 4.2% |
| [caveling-2-mini-llamacpp](https://vcarl.com/evals/llms/draft/configs/caveling-2-mini-llamacpp.md) | caveling-2-mini | scored | 36/48 | 75.0% | 50.0% | 0.0% |
| [inkling-2-mini-llamacpp](https://vcarl.com/evals/llms/draft/configs/inkling-2-mini-llamacpp.md) | Inkling-2-Mini | scored | 33.5/48 | 69.8% | 39.6% | 0.0% |
| [nemochonk-nano-95b-a7b-llamacpp](https://vcarl.com/evals/llms/draft/configs/nemochonk-nano-95b-a7b-llamacpp.md) | NemoChonk-Nano-95B-A7B-Preview | scored | 33.5/48 | 69.8% | 56.3% | 16.7% |
| [qwen3.5-9b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-llamacpp.md) | Qwen3.5-9B | scored | 32/48 | 66.7% | 33.3% | 0.0% |
| [phi-4-omlx-8bit](https://vcarl.com/evals/llms/draft/configs/phi-4-omlx-8bit.md) | phi-4 | scored | 32/48 | 66.7% | 41.7% | 8.3% |
| [hy4.1-flash-llamacpp](https://vcarl.com/evals/llms/draft/configs/hy4.1-flash-llamacpp.md) | Hy4.1-flash | scored | 32/48 | 66.7% | 100.0% | 66.7% |
| [qwen3.5-35b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-35b-a3b-omlx.md) | Qwen3.5-35B-A3B | scored | 32/48 | 66.7% | 33.3% | 0.0% |
| [qwen2.5-32b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-32b-omlx.md) | Qwen2.5-32B-Instruct | scored | 29/48 | 60.4% | 20.8% | 0.0% |
| [qwen3.8-flash-next-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.8-flash-next-llamacpp.md) | Qwen3.8-Flash-Next | scored | 29/48 | 60.4% | 87.5% | 66.7% |
| [cyber-tiel-coder-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/cyber-tiel-coder-35b-a3b-llamacpp.md) | Cyber-Tiel-Coder-35B-A3B | scored | 29/48 | 60.4% | 41.7% | 20.8% |
| [nemotron-3.5-lightning-30b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/nemotron-3.5-lightning-30b-a3b-omlx.md) | NVIDIA-Nemotron-3.5-Lightning-30B-A3B | scored | 29/48 | 60.4% | 20.8% | 0.0% |
| [magistral-small-2509-omlx](https://vcarl.com/evals/llms/draft/configs/magistral-small-2509-omlx.md) | Magistral-Small-2509 | scored | 27/48 | 56.3% | 20.8% | 8.3% |
| [qwen2.5-7b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-7b-omlx.md) | Qwen2.5-7B-Instruct | scored | 25/48 | 52.1% | 4.2% | 0.0% |
| [qwen3-coder-30b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-30b-a3b-omlx.md) | Qwen3-Coder-30B-A3B-Instruct | scored | 25/48 | 52.1% | 8.3% | 4.2% |
| [devstral-small-2-24b-omlx](https://vcarl.com/evals/llms/draft/configs/devstral-small-2-24b-omlx.md) | Devstral-Small-2-24B-Instruct-2512 | scored | 24/48 | 50.0% | 20.8% | 20.8% |
| [lfm2.5-1.2b-instruct-bf16-mlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-bf16-mlx.md) | LFM2.5-1.2B-Instruct-bf16 | scored | 24/48 | 50.0% | 0.0% | 0.0% |
| [lfm2.5-1.2b-instruct-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-bf16-llamacpp.md) | LFM2.5-1.2B-Instruct | scored | 24/48 | 50.0% | 0.0% | 0.0% |
| [gemma-4-e4b-llamacpp](https://vcarl.com/evals/llms/draft/configs/gemma-4-e4b-llamacpp.md) | gemma-4-E4B-it | scored | 24/48 | 50.0% | 0.0% | 0.0% |
| [mistral-small-3.2-24b-omlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-3.2-24b-omlx.md) | Mistral-Small-3.2-24B-Instruct-2506 | scored | 24/48 | 50.0% | 29.2% | 4.2% |
| [lfm3-1.7b-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm3-1.7b-bf16-llamacpp.md) | LFM3-1.7B | scored | 24/48 | 50.0% | 0.0% | 0.0% |
| [lfm2.5-1.2b-thinking-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-thinking-bf16-llamacpp.md) | LFM2.5-1.2B-Thinking | scored | 24/48 | 50.0% | 0.0% | 0.0% |
| [mellum2.1-12b-a2.5b-thinking-omlx](https://vcarl.com/evals/llms/draft/configs/mellum2.1-12b-a2.5b-thinking-omlx.md) | Mellum2.1-12B-A2.5B-Thinking | scored | 23/48 | 47.9% | 0.0% | 4.2% |
| [gemma-4-12b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-12b-omlx.md) | gemma-4-12B-it | scored | 23/48 | 47.9% | 0.0% | 4.2% |
| [ternary-bonsai-2.5-27b-llamacpp](https://vcarl.com/evals/llms/draft/configs/ternary-bonsai-2.5-27b-llamacpp.md) | Ternary-Bonsai-2.5-27B | scored | 23/48 | 47.9% | 0.0% | 4.2% |
| [llama3.1-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/llama3.1-8b-llamacpp.md) | Meta-Llama-3.1-8B-Instruct | scored | 23/48 | 47.9% | 33.3% | 0.0% |
| [gemma-4-31b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-31b-omlx.md) | gemma-4-31b-it | scored | 22/48 | 45.8% | 0.0% | 8.3% |
| [gemma-4-26b-a4b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-26b-a4b-omlx.md) | gemma-4-26b-a4b-it | scored | 22/48 | 45.8% | 0.0% | 8.3% |
| [qwen3-coder-next-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-next-omlx.md) | Qwen3-Coder-Next | scored | 21/48 | 43.8% | 8.3% | 12.5% |
| [qwen3.5-0.8b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-omlx-0ae93cf5.md) | Qwen3.5-0.8B | scored | 19/48 | 39.6% | 0.0% | 0.0% |
| [laguna-s-2.1-omlx](https://vcarl.com/evals/llms/draft/configs/laguna-s-2.1-omlx.md) | Laguna-S-2.1 | scored | 18/48 | 37.5% | 0.0% | 25.0% |
| [muse-glimmer-1.5-30b-llamacpp](https://vcarl.com/evals/llms/draft/configs/muse-glimmer-1.5-30b-llamacpp.md) | Muse-Glimmer-1.5-30B | scored | 18/48 | 37.5% | 10.4% | 35.4% |
| [gpt-oss-20b-llamacpp](https://vcarl.com/evals/llms/draft/configs/gpt-oss-20b-llamacpp.md) | gpt-oss-20b | scored | 17/48 | 35.4% | 0.0% | 29.2% |
| [flint-llamacpp](https://vcarl.com/evals/llms/draft/configs/flint-llamacpp.md) | flint | scored | 15/48 | 31.3% | 0.0% | 37.5% |
| [qwen3.8-27b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.8-27b-omlx.md) | Qwen3.8-27B | scored | 14/48 | 29.2% | 29.2% | 62.5% |
| [lfm2.5-24b-a2b-4bit-omlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-24b-a2b-4bit-omlx.md) | LFM2.5-24B-A2B | scored | 13/48 | 27.1% | 0.0% | 45.8% |
| [qwen3.5-2b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-omlx-11cbdc9a.md) | Qwen3.5-2B | scored | 10/48 | 20.8% | 0.0% | 16.7% |
| [nemotron-nano-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/nemotron-nano-8b-llamacpp-77060fb4.md) | Llama-3.1-Nemotron-Nano-8B-v1 | scored | 4/48 | 8.3% | 0.0% | 0.0% |
| [kimi-linear-48b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/kimi-linear-48b-a3b-mlx.md) | Kimi-Linear-48B-A3B-Instruct | scored | 3/48 | 6.3% | 8.3% | 0.0% |
| [spark-x2.6-1.7b-llamacpp](https://vcarl.com/evals/llms/draft/configs/spark-x2.6-1.7b-llamacpp.md) | Spark-X2.6-1.7B | scored | 1/48 | 2.1% | 0.0% | 83.3% |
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
