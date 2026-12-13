/** Options, output and per-config local state shared by `contribute` and `contribute doctor`. */
import * as fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Options } from "@effect/cli";
import { Command } from "@effect/platform";
import { Console, Effect, Layer } from "effect";
import { loadConfigurations, type ResolvedConfiguration } from "../../config/configurations.js";
import { loadSystemPrompts, SystemPromptRegistry } from "../../config/system-prompts.js";
import { DEFAULT_HOME } from "../../contribute/machine-key.js";
import { listedDevices } from "../../llm/servers/compute.js";
import { gpuPoolBytes } from "../../orchestration/hardware.js";
import type { Runtime } from "../../schema/enums.js";
import type { HardwareProfile } from "../../schema/run-manifest.js";
import { weightsFiles } from "../../store/weights.js";

/** The checkout: its `configs.yaml`, `system-prompts.yaml`, `templates/` and `releases/draft`. */
export const REPO = fileURLToPath(new URL("../../../", import.meta.url));
/** The release contributors run: the checkout's draft. */
export const RELEASE = "draft";
export const SMOKE = "smoke-config";

/** One `--json` event: a line of JSON on stdout. */
export const emit = (e: { readonly event: string } & Record<string, unknown>) =>
  Console.log(JSON.stringify(e));
/** The event under `--json`, else the human line (none when `human` is undefined). */
export const say = (json: boolean, human: string | undefined, e: Parameters<typeof emit>[0]) =>
  json ? emit(e) : human === undefined ? Effect.void : Console.log(human);

export const homeOpt = Options.directory("home", { exists: "either" }).pipe(
  Options.withDescription("Bench home: the machine key (machine-key.pem) and doctor.json"),
  Options.withDefault(DEFAULT_HOME),
);
export const storeOpt = Options.directory("store").pipe(
  Options.withDefault("store"),
  Options.withDescription("Execution store: bundles/, open/, scores/, contributions/"),
);
export const jsonOpt = Options.boolean("json").pipe(
  Options.withDescription("Newline-delimited JSON events on stdout"),
);

/** The checkout's canonical configs: every `configs.yaml` entry not marked `active: false`. */
export const canonicalConfigs = (repo: string = REPO) =>
  Effect.gen(function* () {
    const prompts = yield* loadSystemPrompts(path.join(repo, "system-prompts.yaml"));
    const all = yield* loadConfigurations(path.join(repo, "configs.yaml")).pipe(
      Effect.provide(Layer.succeed(SystemPromptRegistry, prompts)),
    );
    return all.filter((c) => c.active !== false);
  });

/** How to install a missing runtime. */
export const installHint = (runtime: Runtime, platform: string = process.platform) =>
  ({
    llamacpp:
      platform === "darwin"
        ? "brew install llama.cpp"
        : "build llama.cpp for your GPU backend (see AGENTS.md) and put llama-server on PATH or set BENCH_LLAMA_SERVER",
    // cli/deps.ts runs `mlx_lm` under this venv's python (or $VIRTUAL_ENV's).
    mlx: "python3 -m venv ~/llm-env && ~/llm-env/bin/pip install mlx-lm",
    omlx: "brew install jundot/omlx/omlx",
  })[runtime];

/** The fit rule: weights take at most three quarters of the memory a config needs. */
export const memoryBytesOf = (weightsBytes: number | null) =>
  weightsBytes === null ? null : Math.ceil(weightsBytes / 0.75);

/** System memory as Node sees it: `os.totalmem()` and, in a container, the cgroup limit (0 or huge without one). */
export const hostMemory = () => ({
  total: os.totalmem(),
  constrained: process.constrainedMemory(),
});

/**
 * The memory a config must fit: on a Mac, the Metal working set
 * `llama-server --list-devices` reports for MTL0 (below total RAM); else the
 * larger of system memory (a container's limit when lower) and the GPU pool.
 */
export const fitMemoryBytes = (
  p: HardwareProfile,
  o: { readonly total: number; readonly constrained: number; readonly devices?: string },
): number => {
  const metal = listedDevices(o.devices ?? "").find((d) => d.backend === "metal");
  if (metal !== undefined) return metal.mib * 2 ** 20;
  const system = o.constrained > 0 ? Math.min(o.total, o.constrained) : o.total;
  return Math.max(system, gpuPoolBytes(p));
};

export const downloadCommand = (c: ResolvedConfiguration) =>
  [
    `hf download ${c.artifact}`,
    ...(c.runtime === "llamacpp" && c.quant !== undefined ? [`--include "*${c.quant}*.gguf"`] : []),
  ].join(" ");

/** `llama-server --list-devices` on a Mac, for `fitMemoryBytes`; "" elsewhere or when it does not run. */
export const macDevices = (platform: string = process.platform) =>
  platform !== "darwin"
    ? Effect.succeed("")
    : Command.string(
        Command.make(process.env["BENCH_LLAMA_SERVER"] || "llama-server", "--list-devices"),
      ).pipe(Effect.orElseSucceed(() => ""));

/**
 * `c` on this machine: whether its weights are downloaded and their size (on
 * disk, else from `sizeOnHub` when given), whether they fit `memoryBytes` (null
 * while the size is unknown), and its runtime (`version` "unknown": not installed).
 */
export const localState = <R = never>(
  c: ResolvedConfiguration,
  version: string,
  memoryBytes: number,
  platform: string = process.platform,
  sizeOnHub?: (c: ResolvedConfiguration) => Effect.Effect<number | null, never, R>,
) =>
  Effect.gen(function* () {
    const files = yield* weightsFiles(c).pipe(Effect.orElseSucceed(() => undefined));
    const downloaded = files !== undefined && files.length > 0;
    const weightsBytes = downloaded
      ? yield* Effect.promise(() =>
          Promise.all(files.map((f) => fsp.stat(f).then((s) => s.size))).then(
            (sizes) => sizes.reduce((a, b) => a + b, 0),
            () => null,
          ),
        )
      : sizeOnHub === undefined
        ? null
        : yield* sizeOnHub(c);
    const need = memoryBytesOf(weightsBytes);
    return {
      downloaded,
      weightsBytes,
      fits: need === null ? null : need <= memoryBytes,
      runtimeInstalled: version !== "unknown",
      runtimeVersion: version === "unknown" ? null : version,
      installHint: version === "unknown" ? installHint(c.runtime, platform) : null,
      downloadCommand: downloadCommand(c),
    };
  });
