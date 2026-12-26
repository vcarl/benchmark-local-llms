# Contributing runs

A contributor runs the benchmark's canonical configs against the draft release on their own Linux or macOS machine, from a fork of this repo, and sends the owner one signed `.tar.gz` by hand (chat, email or a file share). The owner imports it with `./bench contribute import`, which checks it, places the accepted bundles in the owner's store and re-scores every output. Nothing is uploaded on either side; the contributor's only network use is downloading weights from Hugging Face and, per config, one revision-date lookup and the file listing doctor sizes it from.

If you use a coding agent (Claude Code, Codex, ...), give it the fork and tell it: "Read AGENTS.md and contribute runs from this machine." [AGENTS.md](../AGENTS.md) holds the exact steps, including building llama.cpp for your GPU. The rest of this page is the same flow for a person, then the owner's side.

## Before you start

A contribution keeps the machine busy for the whole run, which can take minutes to hours depending on the configs and the hardware. Doctor's `disk` check prints the total size of the weights to download before anything is downloaded. Your handle is public: it is written into every bundle and named in the published results, where your runs are averaged with everyone's runs of the same config. On a Mac the run goes under `caffeinate` so the machine stays awake (see [Prerequisites](#prerequisites)).

## Contributor side

### Prerequisites

- **A fork of the repo, up to date with the owner's `main`**, with `npm install` run (Node.js 26). The owner's import checks every execution against the owner's current draft prompts; a run made from a stale draft is refused.
- **A machine with enough memory.** A config fits when its weights are at most three quarters of the machine's fit memory: on a Mac, the Metal working set `llama-server --list-devices` reports for `MTL0` (below total RAM), else `sysctl iogpu.wired_limit_mb` when set, else macOS's default GPU working set (2/3 of RAM up to 36 GB, 3/4 above); elsewhere the larger of system memory (a container's memory limit when it is lower) and the GPU pool (every discrete card's VRAM added up, plus the largest amdgpu GTT; a unified pool such as DGX Spark's counts once; GTT and a unified pool are host memory, so a container's limit caps them, while VRAM is outside it). A config larger than GPU memory but within system memory fits and runs partly on the CPU, which is slow (doctor's fit check names these); `gpuLayers` in the results records how much ran on the GPU. Doctor sizes each config from its Hugging Face file listing before you download it (offline it says the size is unknown) and lists downloads only for configs that fit; `contribute` checks the fit against the downloaded weights.
- **A contributor handle**: 2-32 characters of `a-z`, `0-9` and `-`, never `local`. It is written into every bundle. Use a handle, never an email address.
- **In a VM, fixed memory (ballooning off) and the CPU type `host`.** Your machine's identity in the results (`hardwareId`) includes its memory size and CPU name; ballooning memory or an emulated CPU model makes one machine's runs look like several machines', and `pack` leaves out runs on other hardware than the newest.
- **On macOS, the machine kept awake.** Run `contribute` as `caffeinate -i ./bench contribute …`: sleep pauses the run, and the pause lands in the recorded latencies.
- **The system clock set automatically.** Bundles record exact start and finish times, and the import refuses a bundle whose times do not parse or that finished in the future.
- **The runtime each chosen config names.**
  - macOS: `brew install llama.cpp` for `llamacpp`, `brew install jundot/omlx/omlx` for `omlx`, and `mlx-lm` for `mlx` in a Python environment (`python3 -m venv ~/llm-env && ~/llm-env/bin/pip install mlx-lm`).
  - Linux: build llama.cpp for your GPU backend (CUDA, ROCm/HIP, Vulkan or CPU) from a release tag and put `llama-server` on `PATH`, or set `BENCH_LLAMA_SERVER=/path/to/llama-server`. Build from a full clone, or pass `-DLLAMA_BUILD_NUMBER=<tag number>` on a shallow clone: otherwise `llama-server --version` reports build 1 and the runtime version recorded in your results is wrong. The per-backend CMake lines are in [AGENTS.md § Build llama.cpp (Linux)](../AGENTS.md#build-llamacpp-linux). MLX and oMLX run only on macOS.
- **The Hugging Face CLI (`hf`)**: `pipx install huggingface_hub` (or `pip install -U "huggingface_hub[cli]"`). `contribute` never downloads weights.

Docker is not needed: code items are sealed unscored on your machine and scored by the owner on import.

### Check the machine

```sh
./bench contribute doctor --handle <handle>
```

checks everything at once (Node, the checkout, the machine key, the hardware probe, missing GPU devices and drivers, `llama-server`, the GPUs it sees and whether it starts on the smoke-config weights, `hf`, disk space, fit, weights, the handle, the clock, whether the hostname is a common word or appears in the hardware names, which redaction would mangle) and prints every problem with the command that fixes it. The `devices` check names each GPU device or driver it can tell is missing (an NVIDIA GPU without its driver, an old or off-`PATH` CUDA toolkit, no `/dev/dri` render node or no access to it, no Vulkan loader, no ROCm, a GPU not passed into a container, no Metal device) with the install command for your distribution's package manager. It writes the report, with your home directory, host name and user name removed, to `~/.bench/doctor.json`; `pack` includes it for the owner. `--diagnostics` also writes `store/contributions/<handle>-diagnostics-<date>.tar.gz` (the report and raw tool outputs, redacted the same way) and prints its absolute path. If the `disk` check says the weights to download do not fit, pick the configs to run (`--config <id>`) or point `HF_HUB_CACHE` at a bigger disk; don't download past the free space. Run the fixes and run doctor again; if a check still fails, send the diagnostics file to the owner instead of trying further.

### The machine key

The first `./bench contribute` creates this machine's key in `~/.bench/machine-key.pem` (`--home DIR` changes the directory): a P-256 software key, mode 0600, that signs your tarballs. A key file that group or others can read is refused; run `chmod 600` on it. Keep it on this machine and don't delete it between runs.

### Run

```sh
./bench contribute --handle <handle> --config <config-id> [--config <config-id>…]
```

runs each config (with no `--config`: every canonical config that runs here, fits, and has its weights and runtime), `smoke-config` first, against every challenge of the draft, one sample per item, under a local run id recorded in `store/contributions/<runId>.json`. Leave out `--challenges` for a real contribution. Download each config's weights first with the `hf download` line doctor prints, into the Hugging Face cache (`HF_HUB_CACHE`, else `$HF_HOME/hub`, else `~/.cache/huggingface/hub`); a partly downloaded config is not picked until that line is rerun to completion. Each finished cell is sealed as `store/bundles/<digest>.jsonl`. An item that errors, times out or answers wrongly is a result like any other: send every run you complete, not just your best ones.

An interrupted run resumes on its own when you rerun the command; a complete run is not rerun. Before anything runs, `contribute` refuses (recording nothing, exit non-zero) when `smoke-config`'s runtime or weights are missing or no config is ready here: fix what it names (doctor lists every fix) and rerun. A config that fails to run (refused before it starts, or its server fails to start or dies) is recorded in `store/contributions/failures.json` with the reason and the server's last output lines, one entry per config (the latest), the other configs still run, and the command exits non-zero. Don't retry it: pack and send, and the owner sees the failure. Errors print as one `error: …` line on stderr, or under `--json` an `{"event":"error","message":…}` line on stdout.

Never edit `configs.yaml` or `system-prompts.yaml`: a run of an edited config is refused at import.

### Pack and send

```sh
./bench contribute pack
```

writes `store/contributions/<handle>-<YYYY-MM-DD>-<shortid>.tar.gz` (`--out FILE` to choose), prints its path and size, and lists any run it left out with the reason: a run that is not complete (rerun it, then pack again), one on other hardware than your newest run, or one holding your user name or paths anywhere, or your machine's name outside the model's output (in a bundle header or a harness error). When every config failed, the tarball holds only `failures.json` and `doctor.json`; send it all the same. **Send that file to the owner by hand.** Don't open, edit or rebuild it: the import refuses a changed file whole.

### What you share

The tarball ([format](./ARCHIVE-FORMAT.md#contribution-tarball)) holds a manifest (your handle, the release, your hardware profile and the harness commit, each run's id and config digest, your machine key's public half), a signature over it, each run's bundles, `failures.json` and `doctor.json`. A bundle is plain JSON lines, so you can read it before you send it. Its header holds your handle and run id, the config, your hardware profile (CPU, cores, GPU, memory, OS version, architecture), the runtime and its version and server flags, the llama.cpp compute backend from its boot log, the Hugging Face repo and revision of the weights, and start and finish times; each further line holds one item's output and reasoning, token counts, speed, memory and timing. `failures.json` and `doctor.json` are redacted reports for the owner. A tarball holds no host name, user name or file path: `pack` leaves out a run whose bundles hold one and refuses to write a report that still does.

## Owner side

```sh
./bench contribute import [--store DIR] <file.tar.gz>
```

checks the file against this checkout: the hostile tar reader ([format](./ARCHIVE-FORMAT.md#contribution-tarball)), the signature, the report digests, every bundle's digest. Any problem refuses the whole file. Past those checks each run is decided on its own, all or nothing: every bundle binds to its manifest run, release, contributor and hardware; its harness commit is known (`contribute` refuses to run when `git rev-parse HEAD` fails); its config is the owner's canonical `configs.yaml` entry (digest recomputed; a run of an edited config is refused, naming the fields that differ); timestamps are strict; no control characters or host paths; every prompt is current; every draft item of the challenge is held. Accepted bundles are placed in `<store>/bundles/`; a run whose bundles are all already there is `skipped`. Accepted and skipped runs are scored at eval version `null` (as `datasets/draft.yaml` is), code items in the Docker sandbox after a no-op sandbox check.

The report goes to the terminal and to `<file>.import.json` ([fields](./ARCHIVE-FORMAT.md#import-report)): each run's state and reasons, the scores appended, the contributor's failed configs and a doctor summary. The command exits non-zero only when the whole file is refused or on an infrastructure error (IO, sandbox); refused runs are in the report.

Import never edits `datasets/` or any tracked file. Whether an imported bundle joins a dataset is the owner's separate decision: `./bench dataset add draft <bundle…>`, `./bench score --dataset draft`, commit, `./bench report`.

### What the import proves

- **Hardware is self-reported.** The profile is what the contributor's probe recorded; nothing checks it against a real machine.
- **The machine key proves only that one key signed the tarball**: that its contents are unchanged since `pack` and that two tarballs came from the same key. It does not prove who holds the key, which machine it lives on, or that the runs happened as the bundles describe.
- **The owner checks the rest**: every output is re-scored by the owner's scorers, every prompt against the owner's draft, every config against the owner's canonical configs.
- **Weights identity is not verified.** Canonical configs carry no `weightsDigests`, so a bundle's `weightsDigest` is recorded, not checked.

## Testing the flow

`npm run e2e:linux` runs the whole flow on this machine: a `bench-contributor:local` container ([docker/contributor.Dockerfile](../docker/contributor.Dockerfile): Ubuntu, Node, `hf`, CPU llama.cpp; `--build-arg GGML_VULKAN=ON` builds the Vulkan variant) over a fresh clone of HEAD plays the contributor (`doctor` with several faults at once, a CPU smoke-config `contribute`, `pack`), and the host imports into a temp store, including a tampered tarball, hostile tar entries and an edited-config run. It needs Docker and the smoke-config weights in the host's Hugging Face cache (`hf download Qwen/Qwen2.5-0.5B-Instruct-GGUF`), and writes only to a temp dir. `E2E_AMD64=1` also runs the hardware probe in an emulated amd64 container.
