import { generateKeyPairSync, sign } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import { Either } from "effect";
import { describe, expect, it } from "vitest";
import { stableStringify } from "../config/hashing.js";
import { sha256Hex } from "../store/digest.js";
import { READ_LIMITS, readTarGz, verifyContribution, writeTarGz } from "./tarball.js";

const enc = (s: string) => Buffer.from(s, "utf8");
const BUNDLE = enc('{"a":1}\n');
const DIGEST = sha256Hex(BUNDLE);

const left = (r: Either.Either<unknown, string | ReadonlyArray<string>>) => {
  if (Either.isRight(r)) throw new Error("expected Left");
  return typeof r.left === "string" ? r.left : r.left.join("\n");
};

/** A tar (not gzip'd) of one entry with header bytes patched by `patch`, checksum recomputed unless `keepSum`. */
const patched = (patch: (h: Buffer) => void, keepSum = false) => {
  const tar = gunzipSync(writeTarGz([{ name: "manifest.json", bytes: enc("{}") }]));
  const h = tar.subarray(0, 512);
  patch(h);
  if (!keepSum) {
    h.fill(0x20, 148, 156);
    const sum = h.reduce((a, b) => a + b, 0);
    h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "latin1");
  }
  return gzipSync(tar);
};
const setName = (name: string) => (h: Buffer) => {
  h.fill(0, 0, 100);
  h.write(name, 0, "latin1");
};

describe("readTarGz", () => {
  it("round-trips the writer's entries", () => {
    const entries = [
      { name: "manifest.json", bytes: enc("{}") },
      { name: "signature.json", bytes: enc("x".repeat(600)) },
      { name: `bundles/${DIGEST}.jsonl`, bytes: BUNDLE },
    ];
    const files = Either.getOrThrow(readTarGz(writeTarGz(entries)));
    expect([...files.keys()]).toEqual(entries.map((e) => e.name));
    for (const e of entries)
      expect(Buffer.from(files.get(e.name) ?? []).equals(e.bytes)).toBe(true);
  });

  it.each([
    ["../x", /"..\/x": name not allowed/],
    ["/abs", /"\/abs": name not allowed/],
    ["notes.txt", /"notes.txt": name not allowed/],
    ["bundles/ABC.jsonl", /name not allowed/],
  ])("refuses the name %s", (name, reason) => {
    expect(left(readTarGz(patched(setName(name))))).toMatch(reason);
  });

  it.each([
    ["2", "symlink"],
    ["1", "hardlink"],
    ["5", "directory"],
    ["x", "pax header"],
  ])("refuses typeflag %s (%s)", (flag) => {
    expect(left(readTarGz(patched((h) => h.write(flag, 156, "latin1"))))).toMatch(
      `"manifest.json": not a regular file (typeflag "${flag}")`,
    );
  });

  it("refuses a bad checksum, a ustar prefix and a duplicate", () => {
    expect(left(readTarGz(patched((h) => h.write("Z", 0, "latin1"), true)))).toMatch(
      /bad header checksum/,
    );
    expect(left(readTarGz(patched((h) => h.write("evil", 345, "latin1"))))).toMatch(
      /"manifest.json": non-empty ustar prefix/,
    );
    const twice = [
      { name: "manifest.json", bytes: enc("{}") },
      { name: "manifest.json", bytes: enc("{}") },
    ];
    expect(left(readTarGz(writeTarGz(twice)))).toMatch(/"manifest.json": duplicate/);
  });

  it("refuses a gzip bomb, an oversized archive and too many entries", () => {
    const bomb = gzipSync(Buffer.alloc(8 * 2 ** 20));
    expect(bomb.length).toBeLessThan(64 * 1024);
    expect(left(readTarGz(bomb, { ...READ_LIMITS, decompressedBytes: 2 ** 20 }))).toMatch(
      /decompressed size is over/,
    );
    const one = writeTarGz([{ name: "manifest.json", bytes: enc("{}") }]);
    expect(left(readTarGz(one, { ...READ_LIMITS, compressedBytes: 10 }))).toMatch(
      /compressed size/,
    );
    const two = writeTarGz([
      { name: "manifest.json", bytes: enc("{}") },
      { name: "signature.json", bytes: enc("{}") },
    ]);
    expect(left(readTarGz(two, { ...READ_LIMITS, entries: 1 }))).toMatch(/over 1 entries/);
  });

  it("refuses data after the end blocks and a truncated entry", () => {
    const tar = gunzipSync(writeTarGz([{ name: "manifest.json", bytes: enc("{}") }]));
    const trailing = Buffer.concat([tar, Buffer.from("junk")]);
    expect(left(readTarGz(gzipSync(trailing)))).toMatch(/data after an end-of-archive block/);
    expect(left(readTarGz(gzipSync(tar.subarray(0, 600))))).toMatch(/truncated/);
  });
});

const FAILURES = enc(
  `${JSON.stringify([{ configId: "big", reason: "llama-server exited", stderrTail: "oom", extra: 1 }])}\n`,
);
const DOCTOR = enc('{"checks":[]}\n');

describe("verifyContribution", () => {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pub = publicKey.export({ type: "spki", format: "der" }).toString("base64");
  const manifest = {
    format: 1,
    contributor: "alice",
    clientGitSha: "0".repeat(40),
    release: "draft",
    publicKey: pub,
    hardware: { cpu: "Test CPU", cpuCores: 8, memoryGb: 64, os: "TestOS 1" },
    hardwareId: "abc",
    runs: [{ runId: "r1", configId: "cfg", configDigest: "c".repeat(64), bundles: [DIGEST] }],
    packedAt: "2026-12-12T00:00:00.000Z",
    failuresSha256: sha256Hex(FAILURES),
    doctorSha256: sha256Hex(DOCTOR),
  };
  const files = (over: Record<string, Uint8Array | undefined> = {}, m: unknown = manifest) => {
    const signature = sign("sha256", enc(stableStringify(m)), privateKey).toString("base64");
    const all: Record<string, Uint8Array | undefined> = {
      "manifest.json": enc(JSON.stringify(m)),
      "signature.json": enc(JSON.stringify({ signature })),
      "failures.json": FAILURES,
      "doctor.json": DOCTOR,
      [`bundles/${DIGEST}.jsonl`]: BUNDLE,
      ...over,
    };
    return new Map(
      Object.entries(all).flatMap(([k, v]) => (v === undefined ? [] : [[k, v] as const])),
    );
  };

  it("accepts a signed manifest with exactly its bundles", () => {
    const ok = Either.getOrThrow(verifyContribution(files()));
    expect(ok.manifest.contributor).toBe("alice");
    expect([...ok.bundles.keys()]).toEqual([DIGEST]);
    expect(ok.failures).toEqual([
      { configId: "big", reason: "llama-server exited", stderrTail: "oom", extra: 1 },
    ]);
    expect(ok.doctor).toEqual({ checks: [] });
  });

  it("refuses a failures.json or doctor.json that is missing or does not hash to the manifest", () => {
    expect(left(verifyContribution(files({ "failures.json": enc("[]\n") })))).toMatch(
      /failures.json does not hash/,
    );
    expect(left(verifyContribution(files({ "doctor.json": enc("null\n") })))).toMatch(
      /doctor.json does not hash/,
    );
    expect(left(verifyContribution(files({ "doctor.json": undefined })))).toMatch(/no doctor.json/);
  });

  it("refuses a tampered bundle byte, a bad signature, a missing and an extra bundle", () => {
    expect(
      left(verifyContribution(files({ [`bundles/${DIGEST}.jsonl`]: enc('{"a":2}\n') }))),
    ).toMatch(/does not hash to its name/);
    const other = generateKeyPairSync("ec", { namedCurve: "prime256v1" }).privateKey;
    const forged = sign("sha256", enc(stableStringify(manifest)), other).toString("base64");
    expect(
      left(
        verifyContribution(files({ "signature.json": enc(JSON.stringify({ signature: forged })) })),
      ),
    ).toMatch(/does not verify/);
    // A manifest edited after signing.
    const signed = files();
    signed.set("manifest.json", enc(JSON.stringify({ ...manifest, contributor: "mallory" })));
    expect(left(verifyContribution(signed))).toMatch(/does not verify/);
    expect(left(verifyContribution(files({ [`bundles/${DIGEST}.jsonl`]: undefined })))).toMatch(
      /is missing/,
    );
    const extra = `bundles/${"e".repeat(64)}.jsonl`;
    expect(left(verifyContribution(files({ [extra]: BUNDLE })))).toMatch(/not in the manifest/);
  });

  it("reports every problem, not just the first", () => {
    const r = verifyContribution(
      files({ "doctor.json": enc("null\n"), [`bundles/${DIGEST}.jsonl`]: enc('{"a":2}\n') }),
    );
    expect(Either.isLeft(r) && r.left).toEqual([
      "doctor.json does not hash to its manifest digest",
      `bundle ${DIGEST} does not hash to its name`,
    ]);
  });

  it("refuses a manifest of another format or with extra fields", () => {
    expect(left(verifyContribution(files({}, { ...manifest, format: 2 })))).toMatch(
      /manifest.json/,
    );
    expect(left(verifyContribution(files({}, { ...manifest, host: "x" })))).toMatch(
      /manifest.json/,
    );
  });
});
