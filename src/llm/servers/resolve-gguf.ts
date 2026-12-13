/**
 * Resolve a llama.cpp model's local .gguf path in the HuggingFace cache.
 * Port of `runner.py::resolve_llamacpp_gguf`.
 *
 * Input: HuggingFace artifact string (e.g. "Qwen/Qwen3.5-9B-GGUF") + quant
 * label (e.g. "Q8_0"). Output: absolute path to the first matching .gguf
 * file in `<hub cache>/models--<artifact>/` (`hfHubCache`), or a typed failure.
 *
 * The quant match (`matchesGgufQuant`) is case-insensitive and requires the
 * quant to be preceded by `-` or `.` and followed by `.gguf` or `-<digit>`
 * (for multi-shard archives); this mirrors the prototype so migrated archives
 * stay consistent with fresh runs. `ggufIncludeGlobs` is the same rule as
 * `hf download --include` globs. For multi-shard models we return the first
 * shard — llama-server auto-discovers the rest — and only when every
 * `-0000N-of-0000M` shard is present; a partial set is an incomplete download.
 */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { Effect } from "effect";
import { ServerSpawnError } from "../../errors/index.js";
import { hfHubCache } from "./resolve-mlx.js";

const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whether `file` (a name or a hub path) is a `.gguf` of `quant` by the resolver's rule. */
export const matchesGgufQuant = (file: string, quant: string): boolean =>
  file.endsWith(".gguf") &&
  new RegExp(`(?:[-.])${escapeRegex(quant)}(?:\\.gguf|-\\d)`, "i").test(path.posix.basename(file));

/**
 * `hf download --include` globs for exactly the files `matchesGgufQuant`
 * accepts. hf's globs are case-sensitive, so each letter becomes `[Xx]`.
 */
export const ggufIncludeGlobs = (quant: string): ReadonlyArray<string> => {
  const q = quant.replace(/[a-z]/gi, (c) => `[${c.toUpperCase()}${c.toLowerCase()}]`);
  return [`*[-.]${q}.gguf`, `*[-.]${q}-[0-9]*.gguf`];
};

/** `hf download` of `artifact`'s `quant` GGUF files. */
export const ggufDownloadCommand = (artifact: string, quant: string): string =>
  [`hf download ${artifact}`, ...ggufIncludeGlobs(quant).map((g) => `--include "${g}"`)].join(" ");

const SPLIT = /^(.*)-\d{5}-of-(\d{5})\.gguf$/;

/** Every file name of `name`'s GGUF: itself, or each `-0000N-of-0000M` shard. */
export const ggufShardNames = (name: string): ReadonlyArray<string> => {
  const m = SPLIT.exec(name);
  if (m === null) return [name];
  const [, stem, total] = m as unknown as [string, string, string];
  return Array.from(
    { length: Number(total) },
    (_, i) => `${stem}-${String(i + 1).padStart(5, "0")}-of-${total}.gguf`,
  );
};

// HuggingFace cache layout: `snapshots/<sha>/*` are symlinks into `blobs/`,
// so a plain `Dirent.isFile()` check returns false on the .gguf entries.
// Treat symlinks as candidates and validate via `existsSync` (which follows
// symlinks and returns false on broken ones).
const walkGgufs = (root: string): ReadonlyArray<string> => {
  const out: string[] = [];
  const visit = (dir: string): void => {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        visit(full);
      } else if (entry.name.endsWith(".gguf") && (entry.isFile() || entry.isSymbolicLink())) {
        if (existsSync(full)) out.push(full);
      }
    }
  };
  if (existsSync(root)) visit(root);
  return out;
};

export const resolveLlamacppGguf = (
  artifact: string,
  quant: string,
): Effect.Effect<string, ServerSpawnError> =>
  Effect.try({
    try: (): { found?: string; missing?: ReadonlyArray<string> | undefined } => {
      const cacheDirName = `models--${artifact.replace(/\//g, "--")}`;
      // Only snapshots/ holds real files; `.no_exist/` holds empty markers hf
      // writes for missing filenames, which would otherwise match the quant.
      const candidates = walkGgufs(path.join(hfHubCache(), cacheDirName, "snapshots")).filter((p) =>
        matchesGgufQuant(p, quant),
      );
      // Each candidate stands for its whole shard set, named by the first shard.
      const sets = candidates.map((p) =>
        ggufShardNames(path.basename(p)).map((n) => path.join(path.dirname(p), n)),
      );
      sets.sort((a, b) => path.basename(a[0] ?? "").localeCompare(path.basename(b[0] ?? "")));
      const complete = sets.find((s) => s.every((f) => existsSync(f)));
      return complete !== undefined
        ? { found: complete[0] as string }
        : { missing: sets[0]?.filter((f) => !existsSync(f)) };
    },
    catch: (e) =>
      new ServerSpawnError({
        runtime: "llamacpp",
        reason: `Cannot read the Hugging Face cache for ${artifact}: ${e}`,
      }),
  }).pipe(
    Effect.flatMap(
      (r): Effect.Effect<string, ServerSpawnError> =>
        r.found !== undefined
          ? Effect.succeed(r.found)
          : Effect.fail(
              r.missing !== undefined
                ? new ServerSpawnError({
                    runtime: "llamacpp",
                    incomplete: true,
                    reason: `Incomplete download of ${artifact} (quant=${quant}; missing ${r.missing.map((f) => path.basename(f)).join(", ")}). Rerun \`${ggufDownloadCommand(artifact, quant)}\`.`,
                  })
                : new ServerSpawnError({
                    runtime: "llamacpp",
                    reason: `No cached .gguf for ${artifact} (quant=${quant}). Run \`${ggufDownloadCommand(artifact, quant)}\` or adjust configs.yaml.`,
                  }),
            ),
    ),
  );
