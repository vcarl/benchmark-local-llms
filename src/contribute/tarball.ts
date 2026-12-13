/**
 * The contribution tarball (`./bench contribute pack`, format 1): a gzip'd ustar
 * archive of exactly `manifest.json`, `signature.json`, `failures.json`,
 * `doctor.json` and `bundles/<digest>.jsonl`. The writer and the strict reader
 * are hand-written (node:zlib only); the reader treats the archive as hostile.
 * docs/ARCHIVE-FORMAT.md § Contribution tarball.
 */
import { gunzipSync, gzipSync } from "node:zlib";
import { Either, Schema as S } from "effect";
import { stableStringify } from "../config/hashing.js";
import { HardwareProfile } from "../schema/run-manifest.js";
import { sha256Hex } from "../store/digest.js";
import { verifySignature } from "./machine-key.js";

/** A contributor handle: 2-32 of a-z, 0-9 and `-`, starting with a letter or digit; never `local`. */
export const Handle = S.String.pipe(
  S.pattern(/^[a-z0-9][a-z0-9-]{1,31}$/),
  S.filter((h) => h !== "local"),
);

const Digest = S.String.pipe(S.pattern(/^[0-9a-f]{64}$/));

export const ContributionManifest = S.Struct({
  format: S.Literal(1),
  contributor: Handle,
  /** The bundles' `env.harnessGitSha`. */
  clientGitSha: S.String,
  /** `draft`: the checkout's `releases/draft`. */
  release: S.String,
  /** base64 SPKI DER of the P-256 machine key that signed the manifest. */
  publicKey: S.String,
  hardware: HardwareProfile,
  hardwareId: S.String,
  /** Empty when every config failed: the tarball then carries only the reports. */
  runs: S.Array(
    S.Struct({
      runId: S.String,
      configId: S.String,
      configDigest: Digest,
      /** sorted */
      bundles: S.NonEmptyArray(Digest),
    }),
  ),
  packedAt: S.String,
  /** sha256 hex of `failures.json`'s bytes. */
  failuresSha256: Digest,
  /** sha256 hex of `doctor.json`'s bytes. */
  doctorSha256: Digest,
});
export type ContributionManifest = typeof ContributionManifest.Type;

const Signature = S.Struct({ signature: S.String });

/**
 * One entry of `failures.json`: a config that failed (`reason`, maybe a redacted
 * llama-server `stderrTail`) or an incomplete run (`runId`). Other fields are kept.
 */
export const ContributionFailure = S.Struct(
  {
    configId: S.String,
    runId: S.optional(S.String),
    reason: S.String,
    stderrTail: S.optional(S.String),
  },
  S.Record({ key: S.String, value: S.Unknown }),
);
export type ContributionFailure = typeof ContributionFailure.Type;

/** A tarball's JSON report file bytes: `stableStringify` and a newline. */
export const jsonEntry = (value: unknown) => Buffer.from(`${stableStringify(value)}\n`);

const ENTRY_NAME =
  /^(manifest\.json|signature\.json|failures\.json|doctor\.json|bundles\/[0-9a-f]{64}\.jsonl)$/;

export const READ_LIMITS = {
  compressedBytes: 512 * 2 ** 20,
  decompressedBytes: 2 * 2 ** 30,
  entries: 4096,
};

const BLOCK = 512;
const ascii = (s: string) => Buffer.from(s, "ascii");

/** A ustar header for a regular file: mode 0644, uid/gid 0, mtime 0, no user or group names. */
const tarHeader = (name: string, size: number) => {
  const h = Buffer.alloc(BLOCK);
  ascii(name).copy(h, 0);
  ascii("0000644\0").copy(h, 100);
  ascii("0000000\0").copy(h, 108);
  ascii("0000000\0").copy(h, 116);
  ascii(`${size.toString(8).padStart(11, "0")}\0`).copy(h, 124);
  ascii("00000000000\0").copy(h, 136);
  ascii("        ").copy(h, 148);
  ascii("0").copy(h, 156);
  ascii("ustar\u000000").copy(h, 257);
  const sum = h.reduce((a, b) => a + b, 0);
  ascii(`${sum.toString(8).padStart(6, "0")}\0 `).copy(h, 148);
  return h;
};

/** A gzip'd ustar archive of `entries` (names of at most 100 ASCII bytes), in order. */
export const writeTarGz = (
  entries: ReadonlyArray<{ readonly name: string; readonly bytes: Uint8Array }>,
): Uint8Array => {
  const parts: Uint8Array[] = [];
  for (const e of entries) {
    parts.push(tarHeader(e.name, e.bytes.length), e.bytes);
    const pad = (BLOCK - (e.bytes.length % BLOCK)) % BLOCK;
    parts.push(Buffer.alloc(pad));
  }
  parts.push(Buffer.alloc(2 * BLOCK));
  return gzipSync(Buffer.concat(parts));
};

/** A NUL-terminated header field; undefined when bytes follow the first NUL. */
const field = (h: Uint8Array, off: number, len: number) => {
  const f = h.subarray(off, off + len);
  const end = f.indexOf(0);
  if (end >= 0 && f.subarray(end).some((b) => b !== 0)) return undefined;
  return Buffer.from(f.subarray(0, end < 0 ? len : end)).toString("latin1");
};

/** An octal numeric field (NUL/space padded); undefined unless it is digits 0-7. */
const octal = (h: Uint8Array, off: number, len: number) => {
  const s = Buffer.from(h.subarray(off, off + len))
    .toString("latin1")
    .replace(/[\0 ]+$/, "")
    .replace(/^ +/, "");
  return /^[0-7]{1,12}$/.test(s) ? Number.parseInt(s, 8) : undefined;
};

/**
 * The files of a contribution tarball by name, or why it is refused (naming the
 * entry). Bounded by `limits`; accepts only regular files (typeflag `0` or NUL)
 * named by `ENTRY_NAME`, with a valid checksum, the POSIX `ustar` magic and an
 * empty prefix field, each once. Zero blocks may only end the archive.
 */
export const readTarGz = (
  bytes: Uint8Array,
  limits: typeof READ_LIMITS = READ_LIMITS,
): Either.Either<Map<string, Uint8Array>, string> =>
  Either.gen(function* () {
    if (bytes.length > limits.compressedBytes)
      return yield* Either.left(
        `compressed size ${bytes.length} is over ${limits.compressedBytes}`,
      );
    const tar = yield* Either.try({
      try: () => gunzipSync(bytes, { maxOutputLength: limits.decompressedBytes }),
      catch: (e) =>
        e instanceof RangeError
          ? `decompressed size is over ${limits.decompressedBytes}`
          : `not gzip: ${String(e)}`,
    });
    const files = new Map<string, Uint8Array>();
    let off = 0;
    let n = 0;
    while (off < tar.length) {
      if (tar.length - off < BLOCK) return yield* Either.left(`truncated header at byte ${off}`);
      const h = tar.subarray(off, off + BLOCK);
      if (h.every((b) => b === 0)) {
        if (tar.subarray(off).some((b) => b !== 0))
          return yield* Either.left(`data after an end-of-archive block at byte ${off}`);
        break;
      }
      n += 1;
      const at = `entry ${n}`;
      if (n > limits.entries) return yield* Either.left(`${at}: over ${limits.entries} entries`);
      const raw = field(h, 0, 100);
      if (raw === undefined) return yield* Either.left(`${at}: malformed name`);
      const entry = `entry ${JSON.stringify(raw)}`;
      const sum = octal(h, 148, 8);
      const computed = h.reduce((a, b, i) => a + (i >= 148 && i < 156 ? 0x20 : b), 0);
      if (sum !== computed) return yield* Either.left(`${entry}: bad header checksum`);
      if (Buffer.from(h.subarray(257, 265)).toString("latin1") !== "ustar\u000000")
        return yield* Either.left(`${entry}: not a POSIX ustar header`);
      const type = h[156];
      if (type !== 0x30 && type !== 0)
        return yield* Either.left(
          `${entry}: not a regular file (typeflag ${JSON.stringify(String.fromCharCode(type ?? 0))})`,
        );
      if (h.subarray(345, 500).some((b) => b !== 0))
        return yield* Either.left(`${entry}: non-empty ustar prefix`);
      if (!ENTRY_NAME.test(raw)) return yield* Either.left(`${entry}: name not allowed`);
      if (files.has(raw)) return yield* Either.left(`${entry}: duplicate`);
      const size = octal(h, 124, 12);
      if (size === undefined) return yield* Either.left(`${entry}: malformed size`);
      const start = off + BLOCK;
      if (Math.ceil(size / BLOCK) * BLOCK > tar.length - start)
        return yield* Either.left(`${entry}: truncated data`);
      files.set(raw, tar.subarray(start, start + size));
      off = start + Math.ceil(size / BLOCK) * BLOCK;
    }
    return files;
  });

const decodeJson = <A, I>(schema: S.Schema<A, I>, name: string, bytes: Uint8Array | undefined) =>
  bytes === undefined
    ? Either.left(`no ${name}`)
    : S.decodeUnknownEither(S.parseJson(schema))(Buffer.from(bytes).toString("utf8"), {
        onExcessProperty: "error",
      }).pipe(Either.mapLeft((e) => `${name}: ${e.message.slice(0, 300)}`));

/**
 * The checks an importer runs on a tarball's files before touching a store:
 * the manifest decodes (format 1), its signature verifies by its `publicKey`
 * over `stableStringify(manifest)`, `failures.json` and `doctor.json` hash to
 * the manifest's digests and decode, every listed bundle is present once and
 * hashes to its name, and no other bundle is in the archive. Left: every
 * problem found.
 */
export const verifyContribution = (
  files: ReadonlyMap<string, Uint8Array>,
): Either.Either<
  {
    manifest: ContributionManifest;
    bundles: Map<string, Uint8Array>;
    failures: ReadonlyArray<ContributionFailure>;
    doctor: unknown;
  },
  ReadonlyArray<string>
> => {
  const problems: string[] = [];
  const got = <A>(e: Either.Either<A, string>) =>
    Either.isLeft(e) ? void problems.push(e.left) : e.right;
  const manifest = got(
    decodeJson(ContributionManifest, "manifest.json", files.get("manifest.json")),
  );
  const signed = got(decodeJson(Signature, "signature.json", files.get("signature.json")));
  if (
    manifest !== undefined &&
    signed !== undefined &&
    !verifySignature(manifest.publicKey, stableStringify(manifest), signed.signature)
  )
    problems.push("signature.json does not verify over the manifest by its publicKey");
  const report = <A, I>(schema: S.Schema<A, I>, name: string, digest: string | undefined) => {
    const bytes = files.get(name);
    if (bytes === undefined) return void problems.push(`no ${name}`);
    if (digest !== undefined && sha256Hex(bytes) !== digest)
      return void problems.push(`${name} does not hash to its manifest digest`);
    return got(decodeJson(schema, name, bytes));
  };
  const failures = report(S.Array(ContributionFailure), "failures.json", manifest?.failuresSha256);
  const doctor = report(S.Unknown, "doctor.json", manifest?.doctorSha256);
  const bundles = new Map<string, Uint8Array>();
  for (const run of manifest?.runs ?? [])
    for (const digest of run.bundles) {
      if (bundles.has(digest)) {
        problems.push(`bundle ${digest} is listed twice`);
        continue;
      }
      const bytes = files.get(`bundles/${digest}.jsonl`);
      if (bytes === undefined) problems.push(`bundle ${digest} is missing`);
      else if (sha256Hex(bytes) !== digest)
        problems.push(`bundle ${digest} does not hash to its name`);
      bundles.set(digest, bytes ?? new Uint8Array());
    }
  if (manifest !== undefined)
    for (const name of files.keys())
      if (name.startsWith("bundles/") && !bundles.has(name.slice(8, -".jsonl".length)))
        problems.push(`${name} is not in the manifest`);
  return problems.length > 0 || manifest === undefined || failures === undefined
    ? Either.left(problems)
    : Either.right({ manifest, bundles, failures, doctor });
};
