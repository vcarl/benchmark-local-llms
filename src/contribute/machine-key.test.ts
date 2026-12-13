import { generateKeyPairSync } from "node:crypto";
import { chmod, mkdtemp, readdir, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NodeContext } from "@effect/platform-node";
import { Effect, Either } from "effect";
import { afterEach, beforeEach, expect, it } from "vitest";
import { loadMachineKey, machineKey, publicKeyB64, sign, verifySignature } from "./machine-key.js";

let home: string;
beforeEach(async () => {
  home = await mkdtemp(path.join(os.tmpdir(), "machine-key-"));
});
afterEach(async () => {
  await rm(home, { recursive: true, force: true });
});

const run = <A, E>(e: Effect.Effect<A, E, NodeContext.NodeContext>) =>
  Effect.runPromise(Effect.either(e).pipe(Effect.provide(NodeContext.layer)));

it("creates a 0600 key on first use, then loads the same key", async () => {
  expect(Either.isLeft(await run(loadMachineKey(home)))).toBe(true);
  const made = await run(machineKey(home));
  if (Either.isLeft(made)) throw new Error(String(made.left));
  expect((await stat(made.right.keyFile)).mode & 0o777).toBe(0o600);
  expect(await readdir(home)).toEqual(["machine-key.pem"]);
  const again = await run(machineKey(home));
  const loaded = await run(loadMachineKey(home));
  if (Either.isLeft(again) || Either.isLeft(loaded)) throw new Error("reload failed");
  expect(again.right.publicKey).toBe(made.right.publicKey);
  expect(loaded.right.publicKey).toBe(made.right.publicKey);
  expect(publicKeyB64(made.right.privateKey)).toBe(made.right.publicKey);
});

it("signs and verifies; a changed message, wrong key or junk does not verify", async () => {
  const made = await run(machineKey(home));
  if (Either.isLeft(made)) throw new Error(String(made.left));
  const { privateKey, publicKey } = made.right;
  const sig = sign(privateKey, "hello");
  expect(verifySignature(publicKey, "hello", sig)).toBe(true);
  expect(verifySignature(publicKey, "hellO", sig)).toBe(false);
  const other = generateKeyPairSync("ec", { namedCurve: "prime256v1" }).publicKey;
  expect(verifySignature(publicKeyB64(other), "hello", sig)).toBe(false);
  expect(verifySignature("not a key", "hello", sig)).toBe(false);
  expect(verifySignature(publicKey, "hello", "junk")).toBe(false);
  const ed = generateKeyPairSync("ed25519").publicKey;
  expect(verifySignature(publicKeyB64(ed), "hello", sig)).toBe(false);
});

it("refuses a key file others can read, and a non-P-256 key", async () => {
  const made = await run(machineKey(home));
  if (Either.isLeft(made)) throw new Error(String(made.left));
  await chmod(made.right.keyFile, 0o644);
  expect(Either.isLeft(await run(loadMachineKey(home)))).toBe(true);
  const rsa = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
  await writeFile(made.right.keyFile, rsa.export({ type: "pkcs8", format: "pem" }).toString(), {
    mode: 0o600,
  });
  await chmod(made.right.keyFile, 0o600);
  const loaded = await run(loadMachineKey(home));
  expect(Either.isLeft(loaded) && loaded.left.reason).toMatch(/not a valid machine key/);
});
