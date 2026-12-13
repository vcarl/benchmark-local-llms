import * as fsp from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { Effect } from "effect";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  ggufIncludeGlobs,
  ggufShardNames,
  matchesGgufQuant,
  resolveLlamacppGguf,
} from "./resolve-gguf.js";

let home: string;
beforeEach(async () => {
  home = await fsp.mkdtemp(path.join(os.tmpdir(), "gguf-home-"));
  vi.stubEnv("HOME", home);
  vi.stubEnv("HF_HUB_CACHE", "");
  vi.stubEnv("HF_HOME", "");
  vi.stubEnv("XDG_CACHE_HOME", "");
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await fsp.rm(home, { recursive: true, force: true });
});

const snapshot = async (files: ReadonlyArray<string>) => {
  const snap = path.join(
    home,
    ".cache",
    "huggingface",
    "hub",
    "models--Org--M-GGUF",
    "snapshots",
    "s",
  );
  await fsp.mkdir(snap, { recursive: true });
  for (const f of files) await fsp.writeFile(path.join(snap, f), "x");
  return snap;
};

it("ignores hf .no_exist markers and returns the snapshot file", async () => {
  const repo = path.join(home, ".cache", "huggingface", "hub", "models--Org--M-GGUF");
  const marker = path.join(repo, ".no_exist", "sha1");
  const snap = path.join(repo, "snapshots", "sha1");
  await fsp.mkdir(marker, { recursive: true });
  await fsp.mkdir(snap, { recursive: true });
  await fsp.writeFile(path.join(marker, "*-BF16.gguf"), "");
  await fsp.writeFile(path.join(snap, "M-BF16.gguf"), "x");
  const found = await Effect.runPromise(resolveLlamacppGguf("Org/M-GGUF", "BF16"));
  expect(found).toBe(path.join(snap, "M-BF16.gguf"));
});

it("reads the cache at HF_HUB_CACHE", async () => {
  const hub = path.join(home, "big");
  const snap = path.join(hub, "models--Org--M-GGUF", "snapshots", "s");
  await fsp.mkdir(snap, { recursive: true });
  await fsp.writeFile(path.join(snap, "m-q4_k_m.gguf"), "x");
  vi.stubEnv("HF_HUB_CACHE", hub);
  expect(await Effect.runPromise(resolveLlamacppGguf("Org/M-GGUF", "Q4_K_M"))).toBe(
    path.join(snap, "m-q4_k_m.gguf"),
  );
});

it("matches quants case-insensitively and exactly; the include globs accept the same names", () => {
  const names = [
    "qwen2.5-0.5b-instruct-q4_k_m.gguf",
    "M-Q6_K.gguf",
    "M-UD-Q6_K_XL.gguf",
    "Q6_K/M-Q6_K-00001-of-00002.gguf",
    "M.Q6_K.gguf",
    "MQ6_K.gguf",
  ];
  // Python fnmatch semantics as hf applies them: `*` crosses `/`, classes are literal.
  const glob = (g: string) => new RegExp(`^${g.replace(/\./g, "\\.").replace(/\*/g, ".*")}$`);
  for (const quant of ["Q4_K_M", "Q6_K"]) {
    const globs = ggufIncludeGlobs(quant);
    for (const n of names)
      expect(
        globs.some((g) => glob(g).test(n)),
        `${quant} ${n}`,
      ).toBe(matchesGgufQuant(n, quant));
  }
  expect(names.filter((n) => matchesGgufQuant(n, "Q6_K"))).toEqual([
    "M-Q6_K.gguf",
    "Q6_K/M-Q6_K-00001-of-00002.gguf",
    "M.Q6_K.gguf",
  ]);
  expect(matchesGgufQuant("qwen2.5-0.5b-instruct-q4_k_m.gguf", "Q4_K_M")).toBe(true);
  expect(ggufIncludeGlobs("Q4_K_M")).toEqual([
    "*[-.][Qq]4_[Kk]_[Mm].gguf",
    "*[-.][Qq]4_[Kk]_[Mm]-[0-9]*.gguf",
  ]);
});

it("names every shard of a split GGUF", () => {
  expect(ggufShardNames("m-Q8_0.gguf")).toEqual(["m-Q8_0.gguf"]);
  expect(ggufShardNames("m-Q8_0-00002-of-00003.gguf")).toEqual([
    "m-Q8_0-00001-of-00003.gguf",
    "m-Q8_0-00002-of-00003.gguf",
    "m-Q8_0-00003-of-00003.gguf",
  ]);
});

it("resolves a split GGUF only when every shard is present; else an incomplete download", async () => {
  const snap = await snapshot(["m-Q8_0-00002-of-00002.gguf"]);
  const err = await Effect.runPromise(Effect.flip(resolveLlamacppGguf("Org/M-GGUF", "Q8_0")));
  expect(err.incomplete).toBe(true);
  expect(err.reason).toContain("missing m-Q8_0-00001-of-00002.gguf");
  await fsp.writeFile(path.join(snap, "m-Q8_0-00001-of-00002.gguf"), "x");
  expect(await Effect.runPromise(resolveLlamacppGguf("Org/M-GGUF", "Q8_0"))).toBe(
    path.join(snap, "m-Q8_0-00001-of-00002.gguf"),
  );
});

it.skipIf(process.getuid?.() === 0)(
  "reports an unreadable cache as a failure, not a throw",
  async () => {
    const snap = await snapshot(["m-Q8_0.gguf"]);
    await fsp.chmod(snap, 0o000);
    const err = await Effect.runPromise(Effect.flip(resolveLlamacppGguf("Org/M-GGUF", "Q8_0")));
    await fsp.chmod(snap, 0o700);
    expect(err._tag).toBe("ServerSpawnError");
    expect(err.reason).toContain("Cannot read the Hugging Face cache");
  },
);
