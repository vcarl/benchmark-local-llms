/**
 * Resolve a cached MLX model's local snapshot path. Mirror of
 * `resolveLlamacppGguf` for the MLX path.
 *
 * `./bench run` is a pure-execution phase; downloading models is an explicit
 * out-of-tool step (`hf download <artifact>`). Without this
 * pre-check, `mlx_lm.load()` silently calls `snapshot_download()` when given
 * a HF repo id, quietly violating the load/run separation. Passing mlx_lm a
 * local directory path skips the hub roundtrip entirely.
 *
 * A "cached" MLX model here means: a snapshot directory exists under
 * `<hub cache>/models--<artifact>/snapshots/<sha>/` (`hfHubCache`) that
 * contains a resolvable `config.json` and complete weights: every file
 * `model.safetensors.index.json` names in its `weight_map` when the index
 * exists, else at least one `.safetensors` file. (Files in HF cache are
 * symlinks into `blobs/`; a broken symlink fails `existsSync`.) A snapshot
 * missing some of its indexed shards is an incomplete download: reported as
 * such, never resolved.
 *
 * An artifact may instead be a path — absolute, `~`-relative, or `./`-relative
 * — naming a model directory directly. That covers weights that never came
 * from the hub: locally converted, re-quantized, or hand-assembled checkpoints
 * (e.g. a base model with merged MTP heads). The same files are required,
 * checked in the directory itself rather than in a snapshot. Such a config is
 * machine-specific by construction: the path is what lands in the archive's
 * `artifact` field, and it will not resolve on another machine.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { Effect } from "effect";
import { ServerSpawnError } from "../../errors/index.js";

/** Expand a leading `~/` against the current user's home directory. */
const expandHome = (p: string): string =>
  p.startsWith("~/") ? path.join(homedir(), p.slice(2)) : p;

/**
 * The Hugging Face hub cache `hf download` writes to, by hf's own rule:
 * `HF_HUB_CACHE`, else `$HF_HOME/hub`, else `$XDG_CACHE_HOME/huggingface/hub`,
 * else `~/.cache/huggingface/hub`.
 */
export const hfHubCache = (env: NodeJS.ProcessEnv = process.env): string =>
  env["HF_HUB_CACHE"]
    ? path.resolve(expandHome(env["HF_HUB_CACHE"]))
    : env["HF_HOME"]
      ? path.resolve(expandHome(env["HF_HOME"]), "hub")
      : path.join(env["XDG_CACHE_HOME"] || path.join(homedir(), ".cache"), "huggingface", "hub");

const cacheDirFor = (cacheRoot: string, artifact: string): string =>
  path.join(cacheRoot, `models--${artifact.replace(/\//g, "--")}`);

/**
 * True when `artifact` names a filesystem path rather than a HuggingFace repo
 * id. Repo ids are `org/name` with no leading `/`, `~/`, or `./`, so the three
 * prefixes are unambiguous.
 */
export const isPathArtifact = (artifact: string): boolean =>
  artifact.startsWith("/") || artifact.startsWith("~/") || artifact.startsWith("./");

/** A model directory whose weights are only partly downloaded; `missing` names the absent files. */
export interface Incomplete {
  readonly incomplete: string;
  readonly missing: ReadonlyArray<string>;
}

/**
 * `dir` when it holds `config.json` and complete weights; `Incomplete` when
 * `model.safetensors.index.json` names shards that are absent; else undefined.
 */
const checkModelDir = (dir: string): string | Incomplete | undefined => {
  const entries = readdirSync(dir);
  const has = (f: string) => existsSync(path.join(dir, f));
  if (!entries.includes("config.json") || !has("config.json")) return undefined;
  if (has("model.safetensors.index.json")) {
    const index = JSON.parse(
      readFileSync(path.join(dir, "model.safetensors.index.json"), "utf8"),
    ) as { weight_map?: Record<string, string> };
    const shards = [...new Set(Object.values(index.weight_map ?? {}))];
    if (shards.length > 0) {
      const missing = shards.filter((f) => !has(f));
      return missing.length === 0 ? dir : { incomplete: dir, missing };
    }
  }
  return entries.some((e) => e.endsWith(".safetensors") && has(e)) ? dir : undefined;
};

/**
 * Validate a directly-named model directory: its absolute path, `Incomplete`
 * when indexed shards are missing, or undefined when it is missing or lacks
 * the files a loader needs.
 */
export const findModelDir = (artifact: string): string | Incomplete | undefined => {
  const dir = path.resolve(expandHome(artifact));
  // `throwIfNoEntry: false` reports a missing path as `undefined`, keeping
  // this a pure predicate rather than a raising call.
  const stat = statSync(dir, { throwIfNoEntry: false });
  if (stat === undefined || !stat.isDirectory()) return undefined;
  return checkModelDir(dir);
};

/**
 * Pure, testable snapshot finder: the absolute path of a snapshot dir holding
 * the required files; else the first incomplete one; else undefined.
 */
export const findMlxSnapshot = (
  cacheRoot: string,
  artifact: string,
): string | Incomplete | undefined => {
  const snapshotsRoot = path.join(cacheDirFor(cacheRoot, artifact), "snapshots");
  if (!existsSync(snapshotsRoot)) return undefined;
  const snapshots = readdirSync(snapshotsRoot, { withFileTypes: true }).filter((e) =>
    e.isDirectory(),
  );
  // Prefer the alphabetically-latest sha — if a repo has been re-downloaded
  // the newer snapshot wins, and the blobs of older snapshots may have been
  // pruned by hf's garbage collector.
  snapshots.sort((a, b) => b.name.localeCompare(a.name));
  let partial: Incomplete | undefined;
  for (const snap of snapshots) {
    const found = checkModelDir(path.join(snapshotsRoot, snap.name));
    if (typeof found === "string") return found;
    partial ??= found;
  }
  return partial;
};

export interface ResolveMlxOptions {
  /**
   * Runtime tag stamped onto the `ServerSpawnError` when nothing is cached.
   * `omlx` consumes the same MLX safetensors artifacts as `mlx`, so it reuses
   * this resolver and passes its own tag to keep the error accurate.
   */
  readonly runtime?: "mlx" | "omlx";
  /** HF hub cache root. Defaults to `hfHubCache()`. */
  readonly cacheRoot?: string;
}

export const resolveMlxModel = (
  artifact: string,
  options: ResolveMlxOptions = {},
): Effect.Effect<string, ServerSpawnError> => {
  const runtime = options.runtime ?? "mlx";
  return Effect.try({
    try: () =>
      isPathArtifact(artifact)
        ? findModelDir(artifact)
        : findMlxSnapshot(options.cacheRoot ?? hfHubCache(), artifact),
    catch: (e) =>
      new ServerSpawnError({ runtime, reason: `Cannot read the MLX model for ${artifact}: ${e}` }),
  }).pipe(
    Effect.flatMap((found) =>
      typeof found === "string"
        ? Effect.succeed(found)
        : Effect.fail(
            found !== undefined
              ? new ServerSpawnError({
                  runtime,
                  incomplete: true,
                  reason: `Incomplete download at ${found.incomplete} (missing ${found.missing.join(", ")}). Rerun \`hf download ${artifact}\`.`,
                })
              : new ServerSpawnError({
                  runtime,
                  reason: isPathArtifact(artifact)
                    ? `No usable MLX model directory at ${artifact}. It must exist and hold a config.json plus at least one .safetensors file.`
                    : `No cached MLX model for ${artifact}. Run \`hf download ${artifact}\` or adjust configs.yaml.`,
                }),
          ),
    ),
  );
};
