import { describe, expect, it } from "vitest";
import { execution, header } from "../store/__tests__/fixtures.js";
import type { BundleEnv, Execution, VerifiedBundle } from "../store/bundle.js";
import { eligibleRuns } from "./cell-runs.js";

const bundle = (
  digest: string,
  startedAt: string,
  env: Partial<BundleEnv> = {},
  executions: ReadonlyArray<Execution> = [execution("a", 0, { executedAt: startedAt })],
): VerifiedBundle => {
  const h = header();
  return {
    path: `${digest}.jsonl`,
    digest,
    header: { ...h, run: { ...h.run, id: digest, startedAt }, env: { ...h.env, ...env } },
    executions,
  };
};
const digests = (bs: ReadonlyArray<VerifiedBundle>) => bs.map((b) => b.digest);

describe("eligibleRuns", () => {
  it("counts separate runs, newest first", () => {
    const r = eligibleRuns([bundle("a", "2026-01-01"), bundle("b", "2026-02-01")]);
    expect(digests(r.counted)).toEqual(["b", "a"]);
  });
  it("drops the older of two bundles sharing an execution", () => {
    const shared = [execution("a")];
    const r = eligibleRuns([
      bundle("a", "2026-01-01", {}, shared),
      bundle("b", "2026-02-01", {}, shared),
    ]);
    expect(digests(r.counted)).toEqual(["b"]);
    expect(r.otherSetup).toEqual([]);
  });
  it("breaks a startedAt tie between copies by the lower digest", () => {
    const shared = [execution("a")];
    const r = eligibleRuns([
      bundle("y", "2026-01-01", {}, shared),
      bundle("x", "2026-01-01", {}, shared),
    ]);
    expect(digests(r.counted)).toEqual(["x"]);
  });
  it("puts an older runtime version in otherSetup", () => {
    const r = eligibleRuns([
      bundle("a", "2026-01-01", { runtimeVersion: "b1" }),
      bundle("b", "2026-02-01", { runtimeVersion: "b2" }),
    ]);
    expect(digests(r.counted)).toEqual(["b"]);
    expect(digests(r.otherSetup)).toEqual(["a"]);
  });
  it("ignores -lv in server flags", () => {
    const r = eligibleRuns([
      bundle("a", "2026-01-01", { serverFlags: ["--jinja"] }),
      bundle("b", "2026-02-01", { serverFlags: ["--jinja", "-lv", "4"] }),
    ]);
    expect(digests(r.counted)).toEqual(["b", "a"]);
  });
  it("matches a side that recorded nothing", () => {
    const r = eligibleRuns([
      bundle("a", "2026-01-01"),
      bundle("b", "2026-02-01", {
        serverFlags: ["--jinja"],
        ctxSize: 8192,
        compute: { backend: "metal", gpuLayers: { offloaded: 33, total: 33 } },
      }),
    ]);
    expect(digests(r.counted)).toEqual(["b", "a"]);
  });
  it("splits context sizes", () => {
    const r = eligibleRuns([
      bundle("a", "2026-01-01", { ctxSize: 8192 }),
      bundle("b", "2026-02-01", { ctxSize: 65536 }),
    ]);
    expect(digests(r.counted)).toEqual(["b"]);
    expect(digests(r.otherSetup)).toEqual(["a"]);
  });
  it("splits compute backends and GPU layer counts", () => {
    const r = eligibleRuns([
      bundle("a", "2026-01-01", {
        compute: { backend: "metal", gpuLayers: { offloaded: 10, total: 33 } },
      }),
      bundle("b", "2026-02-01", {
        compute: { backend: "metal", gpuLayers: { offloaded: 33, total: 33 } },
      }),
      bundle("c", "2026-03-01", { compute: { backend: "cpu" } }),
    ]);
    expect(digests(r.counted)).toEqual(["c"]);
    expect(digests(r.otherSetup)).toEqual(["b", "a"]);
  });
  it("treats an unknown runtime version as unrecorded, either way round", () => {
    const newestUnknown = eligibleRuns([
      bundle("a", "2026-01-01", { runtimeVersion: "b1" }),
      bundle("b", "2026-02-01", { runtimeVersion: "unknown" }),
    ]);
    expect(digests(newestUnknown.counted)).toEqual(["b", "a"]);
    const olderUnknown = eligibleRuns([
      bundle("a", "2026-01-01", { runtimeVersion: "unknown" }),
      bundle("b", "2026-02-01", { runtimeVersion: "b1" }),
    ]);
    expect(digests(olderUnknown.counted)).toEqual(["b", "a"]);
  });
  it("splits differing extra arguments", () => {
    const r = eligibleRuns([
      bundle("a", "2026-01-01", { extraArgs: ["--x"] }),
      bundle("b", "2026-02-01", { extraArgs: ["--y"] }),
    ]);
    expect(digests(r.counted)).toEqual(["b"]);
    expect(digests(r.otherSetup)).toEqual(["a"]);
  });
  it("drops the older of two bundles sharing only one of several executions", () => {
    const r = eligibleRuns([
      bundle("a", "2026-01-01", {}, [execution("a"), execution("b")]),
      bundle("b", "2026-02-01", {}, [execution("a"), execution("c")]),
    ]);
    expect(digests(r.counted)).toEqual(["b"]);
  });
  it("is empty for no bundles", () => {
    expect(eligibleRuns([])).toEqual({ counted: [], otherSetup: [] });
  });
});
