/** Options, output and per-config local state shared by `contribute` and `contribute doctor`. */
import * as fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Options } from "@effect/cli";
import { Command } from "@effect/platform";
import { Console, Effect, Either, Layer } from "effect";
import { loadConfigurations, type ResolvedConfiguration } from "../../config/configurations.js";
import { loadSystemPrompts, SystemPromptRegistry } from "../../config/system-prompts.js";
import { DEFAULT_HOME } from "../../contribute/machine-key.js";
import { listedDevices } from "../../llm/servers/compute.js";
import { ggufDownloadCommand } from "../../llm/servers/resolve-gguf.js";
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
    // cli/deps.ts runs `mlx_lm` under $VIRTUAL_ENV's python, else this venv's, else python3.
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

/** The memory a config must fit, where that figure came from, and the GPU pool within it (0: none). */
export interface FitMemory {
  readonly bytes: number;
  readonly source: string;
  readonly gpuPool: number;
}

/**
 * The memory a config must fit. On a Mac, the Metal working set: what
 * `llama-server --list-devices` reports for MTL0, else `iogpu.wired_limit_mb`
 * when set (non-zero), else Apple's default GPU working set, 2/3 of RAM up to
 * 36 GB and 3/4 above. Elsewhere, the larger of system memory (a container's
 * memory limit when lower) and the GPU pool, whose host-memory parts (GTT, a
 * unified pool) are capped at that system memory: a cgroup limit binds them,
 * while discrete VRAM is outside it.
 */
export const fitMemory = (
  p: HardwareProfile,
  o: {
    readonly total: number;
    readonly constrained: number;
    readonly devices?: string;
    readonly platform?: string;
    readonly wiredLimitMb?: number;
  },
): FitMemory => {
  if (o.platform === "darwin") {
    const metal = listedDevices(o.devices ?? "").find((d) => d.backend === "metal");
    if (metal !== undefined)
      return { bytes: metal.mib * 2 ** 20, source: "Metal working set", gpuPool: 0 };
    if ((o.wiredLimitMb ?? 0) > 0)
      return {
        bytes: (o.wiredLimitMb ?? 0) * 2 ** 20,
        source: "sysctl iogpu.wired_limit_mb",
        gpuPool: 0,
      };
    const share = o.total <= 36 * 2 ** 30 ? 2 / 3 : 3 / 4;
    return {
      bytes: Math.floor(o.total * share),
      source: `macOS default GPU working set (${share === 0.75 ? "3/4" : "2/3"} of RAM)`,
      gpuPool: 0,
    };
  }
  const limited = o.constrained > 0 && o.constrained < o.total;
  const system = limited ? o.constrained : o.total;
  const gpuPool = gpuPoolBytes(p, system);
  return gpuPool > system
    ? { bytes: gpuPool, source: "GPU pool", gpuPool }
    : { bytes: system, source: limited ? "container memory limit" : "system RAM", gpuPool };
};

export const fitMemoryBytes = (...a: Parameters<typeof fitMemory>) => fitMemory(...a).bytes;

/** `sysctl -n iogpu.wired_limit_mb` on a Mac (0: unset, or elsewhere), for `fitMemory`. */
export const macWiredLimitMb = (platform: string = process.platform) =>
  platform !== "darwin"
    ? Effect.succeed(0)
    : Command.string(Command.make("sysctl", "-n", "iogpu.wired_limit_mb")).pipe(
        Effect.map((s) => Number(s.trim()) || 0),
        Effect.orElseSucceed(() => 0),
      );

/**
 * The fix when git refuses the checkout for "dubious ownership" (another user
 * owns it: root in a container over a bind-mounted checkout).
 */
export const safeDirectoryFix = (repo: string, container: string | undefined) => {
  const dir = path.resolve(repo);
  return container === undefined
    ? `git config --global --add safe.directory ${dir}`
    : `rerun the container with -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=${dir}`;
};

/** Why `git rev-parse HEAD` gave no commit, with the fix: the harness commit a run records must be known. */
export const unknownShaProblem = (stderr: string, repo: string, container: string | undefined) =>
  /dubious ownership/.test(stderr)
    ? `git refuses this checkout (dubious ownership: another user owns it), so the harness commit is unknown; ${safeDirectoryFix(repo, container)}`
    : `the harness commit is unknown (git rev-parse HEAD: ${stderr.trim() || "no output"}); run in a git checkout of the repository`;

export const downloadCommand = (c: ResolvedConfiguration) =>
  c.runtime === "llamacpp" && c.quant !== undefined
    ? ggufDownloadCommand(c.artifact, c.quant)
    : `hf download ${c.artifact}`;

/** `llama-server --list-devices` on a Mac, for `fitMemory`; "" elsewhere or when it does not run. */
export const macDevices = (platform: string = process.platform) =>
  platform !== "darwin"
    ? Effect.succeed("")
    : Command.string(
        Command.make(process.env["BENCH_LLAMA_SERVER"] || "llama-server", "--list-devices"),
      ).pipe(Effect.orElseSucceed(() => ""));

/**
 * `c` on this machine: whether its weights are downloaded (or only partly:
 * `incomplete`, not `downloaded`) and their size (on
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
    const found = yield* Effect.either(weightsFiles(c));
    const files = Either.getOrUndefined(found);
    const downloaded = files !== undefined && files.length > 0;
    // Present but partly downloaded: `hf download` resumes it.
    const incomplete =
      Either.isLeft(found) &&
      found.left._tag === "ServerSpawnError" &&
      found.left.incomplete === true;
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
      incomplete,
      weightsBytes,
      fits: need === null ? null : need <= memoryBytes,
      runtimeInstalled: version !== "unknown",
      runtimeVersion: version === "unknown" ? null : version,
      installHint: version === "unknown" ? installHint(c.runtime, platform) : null,
      downloadCommand: downloadCommand(c),
    };
  });
