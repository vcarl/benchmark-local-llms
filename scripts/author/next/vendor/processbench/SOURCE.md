# ProcessBench sample

- Source: https://huggingface.co/datasets/Qwen/ProcessBench (paper: arXiv:2412.06559, Zheng et al., Qwen Team)
- Revision: 3bdcd5371ed567559a78f559c01c13a6deee7604 (files gsm8k.json, math.json, olympiadbench.json, omnimath.json)
- License: Apache-2.0 (SPDX `Apache-2.0`), from the dataset card metadata (`license: apache-2.0`).
- Attribution: ProcessBench, Qwen Team, Alibaba. Items are used unmodified (problem, steps, label).
- Sample: `sample.json`, 48 items, 12 per split (6 label -1, 6 erroneous with labels spread over 0, 1, 2, 3+), seeded; drawn by `../sample-firsterror.ts`.
- Label convention (source's own): 0-based index of the earliest erroneous paragraph, -1 if none.
