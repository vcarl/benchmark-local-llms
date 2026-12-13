# AGENTS.md

If you were asked to contribute runs, this file is your whole job. If you were asked to change code, docs or the webapp, read [CLAUDE.md](CLAUDE.md) instead; its invariants and workflow apply.

As a contributor's agent, your job: run this benchmark's canonical configs on this machine and produce one signed `.tar.gz` for the human to send to the benchmark owner by hand. Follow this file top to bottom. If a step fails, stop and report the exact error to the human; do not work around it.

The human starts you with: "Read AGENTS.md and contribute runs from this machine."

## What this repo is

`llm-bench` is a local-LLM benchmark harness (TypeScript, Effect-TS). `./bench contribute` runs canonical configs (entries of `configs.yaml`, each a model, runtime, quantization, sampling and system prompt) against the draft release (`releases/draft`) and seals each challenge's results into a bundle. `./bench contribute pack` signs every complete run with this machine's key (`~/.bench/machine-key.pem`, created on first use) into a tarball. The owner imports it, re-scores every output and decides what to do with the runs. Nothing is uploaded; the only network use is downloading weights from Hugging Face (and, per config, one revision-date lookup and the file listing doctor sizes it from). The person-facing version of this flow is [docs/CONTRIBUTING-RUNS.md](docs/CONTRIBUTING-RUNS.md).

## Prerequisites

Linux:
- Node.js 26 (the version `docker/contributor.Dockerfile` uses), `git`, a C/C++ toolchain and `cmake` (Debian/Ubuntu: `sudo apt-get install -y build-essential cmake git curl`).
- The Hugging Face CLI: `pipx install huggingface_hub` (provides `hf`; where pip may install packages, `pip install -U "huggingface_hub[cli]"` works too).
- llama.cpp built for this machine's GPU backend ([Build llama.cpp (Linux)](#build-llamacpp-linux)). The harness never downloads or builds a runtime. Only llama.cpp configs run on Linux.
- In a VM: fixed memory (ballooning off) and the CPU type `host` (Proxmox: CPU type `host`; libvirt: `<cpu mode='host-passthrough'/>`). The machine's identity in the results (`hardwareId`) includes its memory size and CPU name, so ballooning memory or an emulated CPU model makes one machine's runs look like several machines', and pack leaves out runs on other hardware than the newest.

macOS:
- Node.js 26, `git`, Homebrew, and `brew install llama.cpp`.
- `hf` as above (`pipx install huggingface_hub`, after `brew install pipx`).
- MLX configs need `mlx-lm` in a Python environment (`python3 -m venv ~/llm-env && ~/llm-env/bin/pip install mlx-lm`); oMLX configs need `brew install jundot/omlx/omlx`.
- Run `contribute` under `caffeinate -i` (step 3 of [Contribute](#contribute)): a sleeping Mac pauses the run, and the pause lands in the recorded latencies.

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

Needs the NVIDIA driver (`nvidia-smi` lists the GPU; Blackwell cards, RTX 50xx, RTX PRO 6000 and GB10, run only on the open kernel modules, the `-open` driver packages) and the CUDA toolkit (`nvcc`) new enough for the GPU's compute capability ([NVIDIA's table](https://developer.nvidia.com/cuda-gpus)). llama.cpp's [`ggml/src/ggml-cuda/CMakeLists.txt`](https://github.com/ggml-org/llama.cpp/blob/master/ggml/src/ggml-cuda/CMakeLists.txt) builds compute capability 8.9 (RTX 40xx) from CUDA 11.8, 12.0 (RTX 50xx, RTX PRO 6000 Blackwell) from CUDA 12.8, and 12.1 (GB10) from CUDA 12.9.

- Install CUDA from NVIDIA (https://developer.nvidia.com/cuda-downloads), not the distribution's package: Ubuntu 24.04's `nvidia-cuda-toolkit` is CUDA 12.0, too old for Blackwell.
- NVIDIA's packages put `nvcc` in `/usr/local/cuda/bin`, which is not on `PATH`; without it CMake fails with "No CMAKE_CUDA_COMPILER could be found":

  ```sh
  export PATH=/usr/local/cuda/bin:$PATH
  nvcc --version     # release 12.8 or newer for Blackwell
  ```

`contribute doctor`'s `devices` check compares `nvcc --version` with the GPU's compute capability and names the toolkit to install.

By default llama.cpp builds for the GPUs present at build time ([build.md](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md): "By default llama.cpp will be built for the hardware that is connected to the system at that time"), so build on the machine with its GPUs visible:

```sh
cmake -B build -DGGML_CUDA=ON -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
```

Alternatives with the architecture named (without the dot: 12.1 → `121`), for a build where the GPU is not visible or that failed to detect it:

```sh
# Every compute capability this machine's GPUs have, from nvidia-smi
cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES="$(nvidia-smi --query-gpu=compute_cap --format=csv,noheader | sort -u | tr -d . | paste -sd';')" -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
# DGX Spark / GB10: compute capability 12.1 (https://developer.nvidia.com/cuda-gpus: "12.1 | NVIDIA GB10 (DGX Spark)")
cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=121 -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
# RTX PRO 6000 Blackwell / RTX 50xx: 12.0
cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=120 -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
# RTX 4090: 8.9
cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=89 -DLLAMA_CURL=OFF -DLLAMA_BUILD_NUMBER=13190 -DCMAKE_BUILD_TYPE=Release
```

Several GPUs need no flag: llama-server splits the model's layers over every visible device by default.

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

## Appliance OS (TrueNAS SCALE, Unraid): use the container

Untested on real GPU hardware. An appliance OS has a read-only, managed root, so build and run the contributor image ([docker/contributor.Dockerfile](docker/contributor.Dockerfile): Ubuntu, Node, `git`, `hf` and llama.cpp) instead of installing anything on the host.

**The repo on the NAS.** Clone the fork into a directory on a pool dataset (not the boot pool), for example `/mnt/<pool>/bench/repo`, and run every command below from that clone. Without `git` on the host, clone with the image's `git` once the image is there: `docker run --rm -v /mnt/<pool>/bench:/x -w /x bench-contributor:vulkan git clone <fork URL> repo`.

**The image.** The build uses `--build-context`, which needs BuildKit (`docker buildx`). On an AMD or Intel GPU, build the Vulkan variant, from the repo root:

```sh
docker build -f docker/contributor.Dockerfile --build-context repo=. --build-arg GGML_VULKAN=ON -t bench-contributor:vulkan docker
```

Where the NAS's Docker has no BuildKit (or no clone yet), build the image on another x86_64 machine with the same command and carry it over: `docker save bench-contributor:vulkan | gzip > bench-contributor.tar.gz` there, then `docker load < bench-contributor.tar.gz` on the NAS.

**Running it.** Run every step of [Contribute](#contribute) inside the container, with the GPU passed in (`--device /dev/dri`; NVIDIA: `--gpus all` and the NVIDIA Container Toolkit with a CUDA build) and two directories on the pool that outlive `--rm`: the Hugging Face cache, so weights download once, and `~/.bench`, which holds the machine key (a key lost with the container makes each tarball come from a new machine). The clone belongs to another user than the container's root, so `git` refuses it unless `safe.directory` names its mount path, `/work`:

```sh
docker run --rm -it --device /dev/dri \
  -v "$PWD:/work" -w /work \
  -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/work \
  -v /mnt/<pool>/bench/huggingface:/root/.cache/huggingface \
  -v /mnt/<pool>/bench/dot-bench:/root/.bench \
  bench-contributor:vulkan bash
```

Then, in the container's shell, the whole sequence:

```sh
ln -sfn /opt/bench/node_modules node_modules
./bench contribute doctor --handle <handle>
hf download …        # each line doctor's weights check prints
./bench contribute --handle <handle>
./bench contribute pack
```

`store/` is inside the clone, so the tarball lands on the host at `<clone>/store/contributions/<handle>-<YYYY-MM-DD>-<shortid>.tar.gz`, owned by root (the container's user): `sudo cp` it out or `sudo chown` it before sending. Doctor records that it runs in a container, fits configs against the container's memory limit, and when the GPU is not passed in says so rather than asking for a rebuild.

## Contribute

1. **Check the machine.** Ask the human for their handle once: their public contributor name, 2-32 of `a-z`, `0-9`, `-`, never an email address. Then:

   ```sh
   ./bench contribute doctor --handle <handle>
   ```

   It runs every check at once (Node, the checkout, the machine key, the hardware probe, missing GPU devices and drivers, `llama-server`, the GPUs it sees and whether it starts on the smoke-config weights, `hf`, disk space, fit, weights, the handle, the clock, whether the hostname is a common word) and prints one line per check (`PASS`, `WARN` or `FAIL`), each problem with its exact `fix:` command. It writes its report to `~/.bench/doctor.json`. Run the fix commands that fix what they say (install a tool or driver, `chmod 600` the key, download weights), then run doctor again. The `devices` check prints one "missing X" line per GPU device or driver it finds missing, each with its install command; a driver install that needs `sudo` or a reboot is the human's to approve. If anything still fails, stop: rerun with `--diagnostics`, which writes a redacted `store/contributions/<handle>-diagnostics-<YYYY-MM-DD>.tar.gz` and prints its absolute path, and give the human that path to send to the owner. Never edit configs, releases or the harness to make a check pass. `--config <id>` (repeatable) limits the disk, fit and weights checks to those configs.

2. **Download weights.** For each config to run, download its weights into the Hugging Face cache with the exact `hf download …` line the doctor's `weights` check (or `contribute`) prints. Doctor sizes configs from Hugging Face first and lists only configs that fit this machine; offline it cannot size them, so it lists every config. The cache is `HF_HUB_CACHE` when set, else `$HF_HOME/hub`, else `~/.cache/huggingface/hub`, the same rule `hf` follows. If doctor's `disk` check fails for lack of space, stop and ask the human which configs to run (then download only those and pass each as `--config <id>` in step 3), or for a larger disk to point `HF_HUB_CACHE` at (for both `hf` and `bench`). Never download more than the free space holds. A config doctor reports as "incomplete download" is missing files: rerun the `hf download` line it prints, which resumes; `contribute` never picks it until it is complete.

3. **Run.** One command runs every chosen config:

   ```sh
   ./bench contribute --handle <handle> --config <config-id> --config <config-id>
   # or every canonical config that runs here, fits, and has its weights and runtime:
   ./bench contribute --handle <handle>
   # on macOS, with the machine kept awake for the whole run:
   caffeinate -i ./bench contribute --handle <handle>
   ```

   It runs `smoke-config` first, then each config in turn, against every challenge of the draft, and prints one line per cell as it finishes; it can take minutes to hours. Do not pass `--challenges` for a real contribution. Each run is recorded under a run id in `store/contributions/<runId>.json`. An interrupted run resumes on its own when you rerun the same command; a complete run is not rerun.

   Before it runs anything it checks the machine: when `smoke-config`'s runtime or weights are missing, or no config is ready to run here, it refuses with the reason, records nothing and exits non-zero. That is a step to fix (doctor names the fix), not a failed config. An error prints as one `error: …` line (under `--json`, an `{"event":"error","message":…}` line).

   A config that fails (refused before it starts, or its server fails to start or dies) is recorded with its reason and the server's last output lines in `store/contributions/failures.json`, and the command goes on to the next config. At the end it lists the failed configs and exits non-zero. `failures.json` holds one entry per config, its latest failure. Do not retry a failed config or try to fix it: `pack` sends the failures to the owner with the complete runs, and packs them alone when every config failed. Low scores, failed items and timeouts are results, not failures.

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
