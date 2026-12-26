import { describe, expect, it } from "vitest";
import { execution, header } from "../store/__tests__/fixtures.js";
import type { BundleEnv, Execution, VerifiedBundle } from "../store/bundle.js";
import { costMachine, distinctRuns } from "./cell-runs.js";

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

const LAPTOP = { hardwareId: "laptop" };
const SERVER = { hardwareId: "server" };

describe("distinctRuns", () => {
  const runs = (bs: ReadonlyArray<VerifiedBundle>) => digests(distinctRuns(bs));

  it("keeps separate runs, newest first, whatever their setup or machine", () => {
    expect(
      runs([
        bundle("a", "2026-01-01", { runtimeVersion: "b1", ctxSize: 8192 }),
        bundle("c", "2026-03-01", { runtimeVersion: "b3", extraArgs: ["--x"], ...SERVER }),
        bundle("b", "2026-02-01", { runtimeVersion: "b2", serverFlags: ["--jinja"] }),
      ]),
    ).toEqual(["c", "b", "a"]);
  });
  it("drops the older of two bundles sharing an execution", () => {
    const shared = [execution("a")];
    expect(
      runs([bundle("a", "2026-01-01", {}, shared), bundle("b", "2026-02-01", {}, shared)]),
    ).toEqual(["b"]);
  });
  it("breaks a startedAt tie between copies by the lower digest", () => {
    const shared = [execution("a")];
    expect(
      runs([bundle("y", "2026-01-01", {}, shared), bundle("x", "2026-01-01", {}, shared)]),
    ).toEqual(["x"]);
  });
  it("drops the older of two bundles sharing only one of several executions", () => {
    expect(
      runs([
        bundle("a", "2026-01-01", {}, [execution("a"), execution("b")]),
        bundle("b", "2026-02-01", {}, [execution("a"), execution("c")]),
      ]),
    ).toEqual(["b"]);
  });
});

describe("costMachine", () => {
  const on = (env: Partial<BundleEnv>, challenge: string, startedAt: string) => {
    const b = bundle(`${env.hardwareId}-${challenge}-${startedAt}`, startedAt, env);
    return { ...b, header: { ...b.header, challenge } };
  };

  const HEADLINE = new Set(["math", "code"]);

  it("is the machine whose runs cover the most suites, whatever their number or age", () => {
    expect(
      costMachine(
        [
          on(LAPTOP, "math", "2026-01-01"),
          on(LAPTOP, "code", "2026-01-01"),
          on(SERVER, "math", "2026-02-01"),
          on(SERVER, "math", "2026-02-02"),
          on(SERVER, "math", "2026-02-03"),
        ],
        HEADLINE,
      ),
    ).toBe("laptop");
  });
  it("counts headline suites before side suites", () => {
    expect(
      costMachine(
        [
          on(LAPTOP, "math", "2026-01-01"),
          on(LAPTOP, "code", "2026-01-01"),
          on(SERVER, "math", "2026-02-01"),
          on(SERVER, "smoke", "2026-02-01"),
          on(SERVER, "observed", "2026-02-01"),
        ],
        HEADLINE,
      ),
    ).toBe("laptop");
  });
  it("then the one with the most runs", () => {
    expect(
      costMachine(
        [
          on(SERVER, "math", "2026-02-01"),
          on(LAPTOP, "math", "2026-01-01"),
          on(LAPTOP, "math", "2026-01-02"),
        ],
        HEADLINE,
      ),
    ).toBe("laptop");
  });
  it("then the one with the newest run", () => {
    expect(
      costMachine(
        [
          on(SERVER, "math", "2026-01-01"),
          on(LAPTOP, "math", "2026-01-02"),
          on(LAPTOP, "code", "2026-01-02"),
          on(SERVER, "code", "2026-01-03"),
        ],
        HEADLINE,
      ),
    ).toBe("server");
  });
  it("is undefined without runs", () => {
    expect(costMachine([], HEADLINE)).toBeUndefined();
  });
});
