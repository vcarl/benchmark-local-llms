/**
 * The machine key: a software P-256 key at `<home>/machine-key.pem` (PKCS8 PEM,
 * mode 0600), created on first use. It signs what a contributor hands over; the
 * public half travels as base64 SPKI DER. `<home>` defaults to `~/.bench`.
 */
import {
  createPrivateKey,
  createPublicKey,
  sign as cryptoSign,
  verify as cryptoVerify,
  generateKeyPairSync,
  type KeyObject,
  randomBytes,
} from "node:crypto";
import os from "node:os";
import path from "node:path";
import { FileSystem } from "@effect/platform";
import { Effect, Either } from "effect";
import { MachineKeyError } from "../errors/index.js";

export const DEFAULT_HOME = path.join(os.homedir(), ".bench");

export interface MachineKey {
  readonly keyFile: string;
  /** Base64 SPKI DER. */
  readonly publicKey: string;
  readonly privateKey: KeyObject;
}

const isP256 = (k: KeyObject) =>
  k.asymmetricKeyType === "ec" && k.asymmetricKeyDetails?.namedCurve === "prime256v1";

/** Base64 SPKI DER of `key`'s public half (a private key's or a public key's). */
export const publicKeyB64 = (key: KeyObject): string =>
  (key.type === "private" ? createPublicKey(key) : key)
    .export({ type: "spki", format: "der" })
    .toString("base64");

/** Base64 DER ECDSA-SHA256 signature over the UTF-8 bytes of `message`. */
export const sign = (privateKey: KeyObject, message: string): string =>
  cryptoSign("sha256", Buffer.from(message, "utf8"), privateKey).toString("base64");

/** True only when `signature` is `publicKey`'s (a P-256 key) over `message`; malformed input is false. */
export const verifySignature = (publicKey: string, message: string, signature: string): boolean =>
  Either.try(() => {
    const key = createPublicKey({
      key: Buffer.from(publicKey, "base64"),
      format: "der",
      type: "spki",
    });
    return (
      isP256(key) &&
      cryptoVerify("sha256", Buffer.from(message, "utf8"), key, Buffer.from(signature, "base64"))
    );
  }).pipe(Either.getOrElse(() => false));

const keyFileOf = (home: string) => path.join(home, "machine-key.pem");

/** Reads the key file: refused when group or others can access it, or when it is not a P-256 private key. */
const readKey = (keyFile: string) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const fail = (e: unknown) => new MachineKeyError({ reason: `${keyFile}: ${String(e)}` });
    const { mode } = yield* fs.stat(keyFile).pipe(Effect.mapError(fail));
    if ((mode & 0o077) !== 0) {
      return yield* new MachineKeyError({
        reason: `${keyFile} is accessible to other users; run chmod 600 ${keyFile}`,
      });
    }
    const pem = yield* fs.readFileString(keyFile).pipe(Effect.mapError(fail));
    const invalid = new MachineKeyError({
      reason: `${keyFile} is not a valid machine key (a P-256 private key)`,
    });
    const privateKey = yield* Effect.try({
      try: () => createPrivateKey(pem),
      catch: () => invalid,
    });
    if (!isP256(privateKey)) return yield* invalid;
    return { keyFile, publicKey: publicKeyB64(privateKey), privateKey } satisfies MachineKey;
  });

/** This machine's existing key under `home` (never created). */
export const loadMachineKey = (home: string = DEFAULT_HOME) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const keyFile = keyFileOf(home);
    const exists = yield* fs
      .exists(keyFile)
      .pipe(Effect.mapError((e) => new MachineKeyError({ reason: `${keyFile}: ${String(e)}` })));
    if (!exists) return yield* new MachineKeyError({ reason: `no machine key at ${keyFile}` });
    return yield* readKey(keyFile);
  });

/**
 * This machine's key under `home`, created on first use: written whole to a
 * private temp file (mode 0600), then linked into place, so the key file never
 * exists partly written and a concurrent creator's key wins.
 */
export const machineKey = (home: string = DEFAULT_HOME) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const keyFile = keyFileOf(home);
    const fail = (e: unknown) => new MachineKeyError({ reason: `${keyFile}: ${String(e)}` });
    if (!(yield* fs.exists(keyFile).pipe(Effect.mapError(fail)))) {
      yield* fs.makeDirectory(home, { recursive: true }).pipe(Effect.mapError(fail));
      const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
      const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
      const tmp = `${keyFile}.${randomBytes(6).toString("hex")}.tmp`;
      yield* fs.writeFileString(tmp, pem, { mode: 0o600, flag: "wx" }).pipe(Effect.mapError(fail));
      yield* fs.link(tmp, keyFile).pipe(
        Effect.catchIf(
          (e) => e._tag === "SystemError" && e.reason === "AlreadyExists",
          () => Effect.void,
        ),
        Effect.ensuring(fs.remove(tmp).pipe(Effect.ignore)),
        Effect.mapError(fail),
      );
    }
    return yield* readKey(keyFile);
  });
