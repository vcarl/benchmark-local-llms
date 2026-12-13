# AGENTS.md

You are a contributor's agent. Your job: run this benchmark's canonical configs on this machine and produce one signed `.tar.gz` for the human to send to the benchmark owner by hand. Follow this file top to bottom. If a step fails, stop and report the exact error to the human; do not work around it.

The human starts you with: "Read AGENTS.md and contribute runs from this machine."

## What this repo is

`llm-bench` is a local-LLM benchmark harness (TypeScript, Effect-TS). `./bench contribute` runs canonical configs (entries of `configs.yaml`, each a model, runtime, quantization, sampling and system prompt) against the draft release (`releases/draft`) and seals each challenge's results into a bundle. `./bench contribute pack` signs every complete run with this machine's key (`~/.bench/machine-key.pem`, created on first use) into a tarball. The owner imports it, re-scores every output and decides what to do with the runs. Nothing is uploaded; the only network use is downloading weights from Hugging Face (and one revision-date lookup per config). The person-facing version of this flow is [docs/CONTRIBUTING-RUNS.md](docs/CONTRIBUTING-RUNS.md).

## Prerequisites

Linux:
- Node.js 26 (the version `docker/contributor.Dockerfile` uses), `git`, a C/C++ toolchain and `cmake` (Debian/Ubuntu: `sudo apt-get install -y build-essential cmake git curl`).
- The Hugging Face CLI: `pipx install huggingface_hub` (provides `hf`; where pip may install packages, `pip install -U "huggingface_hub[cli]"` works too).
- llama.cpp built for this machine's GPU backend ([Build llama.cpp (Linux)](#build-llamacpp-linux)). The harness never downloads or builds a runtime. Only llama.cpp configs run on Linux.

macOS:
- Node.js 26, `git`, Homebrew, and `brew install llama.cpp`.
- `hf` as above (`pipx install huggingface_hub`, after `brew install pipx`).
- MLX configs need `mlx-lm` in a Python environment (`python3 -m venv ~/llm-env && ~/llm-env/bin/pip install mlx-lm`); oMLX configs need `brew install jundot/omlx/omlx`.

Both: the fork is up to date with the owner's `main` (the owner's import refuses a bundle whose prompts are not the owner's current draft), and the system clock is set automatically. Docker is not needed: code items are scored by the owner.

## Install

```sh
npm install
```

## Build llama.cpp (Linux)

Pick the backend that matches the hardware. Use a full clone at a release tag, or a shallow clone with `-DLLAMA_BUILD_NUMBER=<tag number>`: a shallow clone otherwise reports build 1, and the runtime version recorded in the results would be wrong. The tag below is the one `docker/contributor.Dockerfile` pins; a newer release tag works the same way.

```sh
git clone --depth 1 --branch b13190 https://github.com/ggml-org/llama.cpp ~/llama.cpp
cd ~/llama.cpp
```

Then the configure line for this machine's GPU (always keep `-DLLAMA_BUILD_NUMBER=13190` on a shallow clone). If a build fails, do not improvise flags: run `./bench contribute doctor --handle <handle> --diagnostics` and give the human the diagnostics file to send to the owner.

### NVIDIA

Needs the CUDA toolkit (`nvcc`). Name the GPU's compute capability in `CMAKE_CUDA_ARCHITECTURES` (without the dot: 12.1 → `121`).

```sh
# DGX Spark / GB10: compute capability 12.1
# source: https://developer.nvidia.com/cuda-gpus ("12.1 | NVIDIA GB10 (DGX Spark)")
# flag:   https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md (CUDA: "list each varying Compute Capability in CMAKE_CUDA_ARCHITECTURES")
cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=121 -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
# Another NVIDIA GPU: its compute capability from https://developer.nvidia.com/cuda-gpus, e.g. 8.9 → 89
cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=<cc without the dot> -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
```

### AMD

Vulkan first (needs the Mesa RADV Vulkan driver and, per llama.cpp's build docs on Debian/Ubuntu, `sudo apt-get install libvulkan-dev glslc spirv-headers`); ROCm/HIP is the alternative where ROCm is installed.

```sh
# Vulkan (Strix Halo / Radeon 8060S, and any GPU with Vulkan drivers)
# source: https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md (Vulkan, Linux: "cmake -B build -DGGML_VULKAN=1")
cmake -B build -DGGML_VULKAN=ON -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
# ROCm/HIP, Strix Halo is gfx1151
# source: https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md (HIP: "-DGGML_HIP=ON -DGPU_TARGETS=gfx1030")
# gfx1151: https://rocm.docs.amd.com/en/latest/about/release-notes.html ("gfx1151 Strix Halo", Ryzen AI Max 300 series; Ubuntu only)
cmake -B build -DGGML_HIP=ON -DGPU_TARGETS=gfx1151 -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
```

### CPU only

```sh
cmake -B build -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
```

### Build and check

```sh
cmake --build build --target llama-server -j"$(nproc)"
```

Put `llama-server` where the harness finds it: on `PATH`, or `export BENCH_LLAMA_SERVER=$HOME/llama.cpp/build/bin/llama-server`. Check it:

```sh
llama-server --version     # must print the build number you chose, not build 1
```

(On macOS `brew install llama.cpp` is enough.)

## Contribute

1. **Check the machine.** Ask the human for their handle once: their public contributor name, 2-32 of `a-z`, `0-9`, `-`, never an email address. Then:

   ```sh
   ./bench contribute doctor --handle <handle>
   ```

   It runs every check at once (Node, the checkout, the machine key, the hardware probe, `llama-server` and whether it starts on the smoke-config weights, `hf`, disk space, fit, weights, the handle, the clock) and prints one line per check (`PASS`, `WARN` or `FAIL`), each problem with its exact `fix:` command. It writes its report to `~/.bench/doctor.json`. Run the fix commands that fix what they say (install a tool, `chmod 600` the key, download weights), then run doctor again. If anything still fails, stop: rerun with `--diagnostics`, which writes a redacted `store/contributions/<handle>-diagnostics-<YYYY-MM-DD>.tar.gz`, and give the human its absolute path to send to the owner. Never edit configs, releases or the harness to make a check pass. `--config <id>` (repeatable) limits the disk, fit and weights checks to those configs.

2. **Download weights.** For each config to run, download its weights into the Hugging Face cache with the exact `hf download …` line the doctor's `weights` check (or `contribute`) prints.

3. **Run.** One command runs every chosen config:

   ```sh
   ./bench contribute --handle <handle> --config <config-id> --config <config-id>
   # or every canonical config that runs here, fits, and has its weights and runtime:
   ./bench contribute --handle <handle>
   ```

   It runs `smoke-config` first, then each config in turn, against every challenge of the draft, and prints one line per cell as it finishes; it can take minutes to hours. Do not pass `--challenges` for a real contribution. Each run is recorded under a run id in `store/contributions/<runId>.json`. An interrupted run resumes on its own when you rerun the same command; a complete run is not rerun.

   A config that fails (refused before it starts, or its server fails to start or dies) is recorded with its reason and the server's last output lines in `store/contributions/failures.json`, and the command goes on to the next config. At the end it lists the failed configs and exits non-zero. Do not retry a failed config or try to fix it: `pack` sends the failures to the owner with the complete runs. Low scores, failed items and timeouts are results, not failures.

4. **Pack.**

   ```sh
   ./bench contribute pack
   ```

   It writes `store/contributions/<handle>-<YYYY-MM-DD>-<shortid>.tar.gz` (`--out FILE` to choose), prints its path and size, and lists what the owner will see: each complete run, each recorded failure, each run it left out with the reason, and whether the doctor report is included. An interrupted run is worth rerunning once and packing again; a failed config is not.

5. **Hand over.** Tell the human the file's absolute path and that they send it to the owner by hand (chat, email or a file share). That is the end of your job.

## Never do

- Never edit `configs.yaml`, `system-prompts.yaml` or `templates/`, and never run with a modified config: the owner's import refuses a run whose config differs from the canonical one.
- Never edit `releases/`, `datasets/` or scorers.
- Never edit, unpack-and-repack or hand-assemble a bundle or a tarball; only `./bench contribute pack` writes one.
- Never submit runs you didn't execute on this machine.
- Never commit, push or open a pull request; never upload anything anywhere. The human sends the tarball by hand.
- Never reuse another machine's `machine-key.pem` or copy this one elsewhere; never loosen its mode 0600.
- Never put an email address, hostname or path in the handle or in any file you add.
- If a step other than a config's run fails, stop and report the error to the human rather than working around it. A failed config's run is already recorded: pack and send.

`./bench contribute` has no `--allow-dirty`-style flag; do not look for one. Leave the working tree as the human gave it.
