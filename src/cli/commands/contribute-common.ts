/** Options, output and per-config local state shared by `contribute` and `contribute doctor`. */
import * as fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Options } from "@effect/cli";
import { Console, Effect, Layer } from "effect";
import { loadConfigurations, type ResolvedConfiguration } from "../../config/configurations.js";
import { loadSystemPrompts, SystemPromptRegistry } from "../../config/system-prompts.js";
import { DEFAULT_HOME } from "../../contribute/machine-key.js";
import type { Runtime } from "../../schema/enums.js";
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

export const downloadCommand = (c: ResolvedConfiguration) =>
  [
    `hf download ${c.artifact}`,
    ...(c.runtime === "llamacpp" && c.quant !== undefined ? [`--include "*${c.quant}*.gguf"`] : []),
  ].join(" ");

/**
 * `c` on this machine: whether its weights are downloaded and their size on
 * disk, whether they fit `memoryBytes` (null while the size is unknown), and its
 * runtime (`version` "unknown": not installed).
 */
export const localState = (
  c: ResolvedConfiguration,
  version: string,
  memoryBytes: number,
  platform: string = process.platform,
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
      : null;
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
