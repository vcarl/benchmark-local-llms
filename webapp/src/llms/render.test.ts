import { describe, expect, it } from "vitest";
import { CREDITS } from "../lib/credits";
import { scopeRow } from "../lib/model";
import type { Cell, CellRun, Row, RowsDataset } from "../lib/rows";
import type { IndexEntry } from "../lib/snapshots";
import { renderLlms } from "./render";

const cell = (items: number, passed: number): Cell => ({
  status: "scored",
  items,
  passed,
  nearMissCredit: 0,
  // Six one-item families per cell, so the interval exists (MIN_CLUSTERS 5).
  families: Object.fromEntries(Array.from({ length: items }, (_, i) => [`f${i}`, [1, i < passed ? 1 : 0]])),
  scopes: { core: [items, passed] },
  scopeFamilies: {},
  failureKinds: { wrong: items - passed },
  cost: { tokens: 100, wallSec: 10, peakMemoryGb: 8, genTps: 20 },
  samples: [1, 1],
  executedFrom: null,
  executedTo: null,
  runtimeVersions: [],
  gitShas: [],
  sourceAttempts: [],
  restamped: false,
});

const row = (id: string, passed: number, o: Partial<Row> = {}): Row => ({
  rowId: `${id}@hw`,
  modelKey: id,
  modelName: id,
  configHash: `${id}hash0000`,
  configId: id,
  hardwareId: "hw",
  artifact: `org/${id}`,
  runtime: "llamacpp",
  quant: "Q4_K_M",
  temperature: 0,
  variant: {},
  variantLabel: "",
  cells: { c1: cell(6, passed) },
  passRate: passed / 6,
  completeness: { state: "complete", challenges: [1, 1], items: [6, 6] },
  freshness: { executedFrom: null, executedTo: null },
  provenance: { runtimeVersions: ["b1"], gitShas: [], submitters: ["local"], samples: [1, 1], restamped: 0, mixed: false },
  ...o,
});

const ds: RowsDataset = {
  dataset: { label: "draft", title: "Pre-release (draft)", archiveDir: "", challengesDir: "", release: "draft", version: null, errata: [], ranked: true, legacy: false },
  releaseFile: { release: "draft" },
  schemaVersion: 4,
  challengeSet: [{ id: "c1", version: 1, hash: "h", items: 6, scopes: { core: 6 } }],
  hardware: {},
  // Two rows of one configId: their pages get the config hash appended.
  rows: [row("a", 5), row("b", 3), row("b", 6, { rowId: "b2@hw", configHash: "b2hash0000", variantLabel: "weights x" })],
};
const entry: IndexEntry = { dataset: "draft", title: ds.dataset.title, release: "draft", evalVersion: null, ranked: true, legacy: false, digest: "d1", rows: 3, challenges: 1, span: null };
const input = { index: [entry], snapshots: new Map([["d1", ds]]), siteUrl: "https://example.test/evals/", dataOrigin: "https://data.test/" };

describe("renderLlms", () => {
  const out = renderLlms(input);

  it("is deterministic and writes the expected pages", () => {
    expect(renderLlms(input)).toEqual(out);
    expect([...out.keys()].sort()).toEqual([
      "llms.txt",
      "llms/draft/challenges/c1.md",
      "llms/draft/configs/a.md",
      "llms/draft/configs/b-b2hash00.md",
      "llms/draft/configs/b-bhash000.md",
      "llms/draft/leaderboard.md",
      "llms/draft/release.md",
      "llms/methodology.md",
      "llms/sources.md",
    ]);
  });

  it("ranks with the webapp's numbers and links absolutely", () => {
    const board = out.get("llms/draft/leaderboard.md") ?? "";
    const lines = board.split("\n").filter((l) => /^\| \d/.test(l));
    expect(lines.map((l) => /\[([^\]]+)\]/.exec(l)?.[1])).toEqual(["b", "a", "b"]);
    const a = scopeRow(ds.rows[0] as Row, { items: "all", challenges: [] });
    expect(lines[1]).toContain(`${((a.score) * 100).toFixed(1)}% ± ${((a.ci ?? 0) * 100).toFixed(1)}`);
    expect(lines[0]).toContain("(https://example.test/evals/llms/draft/configs/b-b2hash00.md) (weights x)");
    expect(out.get("llms.txt")).toContain("](https://example.test/evals/llms/draft/leaderboard.md)");
    expect(out.get("llms/methodology.md")).toContain("https://data.test/snapshots/");
  });

  it("ranks one config per model by possible ranks, and lists its other configs apart", () => {
    const [main, others] = (out.get("llms/draft/leaderboard.md") ?? "").split("## Other configs") as [string, string];
    expect(main).toContain("| Possible ranks | Beats | Loses to | Config |");
    expect(main).toMatch(/^\| 1–2 \| 0 \| 0 \| \[b\]\(\S+b-b2hash00\.md\)/m);
    expect(main).toMatch(/^\| 1–2 \| 0 \| 0 \| \[a\]/m);
    expect(main).not.toContain("b-bhash000.md");
    expect(others).toMatch(/^\| 1–2 of 2 \| 0 \| 0 \| \[b\]\(\S+b-bhash000\.md\)/m);
    expect(out.get("llms/draft/configs/a.md")).toContain("Possible ranks 1–2 of 2 models");
    const other = out.get("llms/draft/configs/b-bhash000.md") ?? "";
    expect(other).not.toContain("of 2 models");
    expect(other).toContain("Possible ranks 1–2 of 2 configs of this model");
    for (const [path, text] of out) expect(text, path).not.toMatch(/\btiers?\b/i);
    for (const path of ["llms/methodology.md", "llms.txt"]) expect(out.get(path), path).toContain("not consistency between runs.");
  });

  it("lists a row with missing suites apart, at the rate on what it ran, without rank or margin", () => {
    const skipped: Cell = { ...cell(6, 0), status: "not_run", failureKinds: {}, cost: null };
    const partial = row("p", 3, {
      cells: { c1: cell(6, 3), c2: skipped },
      completeness: { state: "partial", challenges: [1, 2], items: [6, 12] },
    });
    const withPartial: RowsDataset = {
      ...ds,
      challengeSet: [...ds.challengeSet, { ...ds.challengeSet[0]!, id: "c2" }],
      rows: [...ds.rows.map((r) => ({ ...r, cells: { ...r.cells, c2: cell(6, 5) } })), partial],
    };
    const got = renderLlms({ ...input, snapshots: new Map([["d1", withPartial]]) });
    const [ranked, missing] = (got.get("llms/draft/leaderboard.md") ?? "").split("## Not ranked: missing suites") as [string, string];
    expect(ranked).not.toContain("configs/p.md");
    const line = missing.split("\n").find((l) => l.includes("configs/p.md")) ?? "";
    expect(line).toContain("| 50.0% |");
    expect(line).toContain("| 1 of 2 |");
    expect(line).not.toContain("±");
    const config = got.get("llms/draft/configs/p.md") ?? "";
    expect(config).toContain("Partial pass rate 50.0% over the 1 of 2 suites run; not ranked until every suite is run.");
    expect(config).not.toContain("Possible ranks");
    // A suite that never ran has no rate; 0.0% would read as a result.
    expect(config).toMatch(/challenges\/c2\.md\) \| not_run \| — \| — \|/);
    expect(got.get("llms/draft/challenges/c2.md")).toMatch(/^\| \[p\]\(\S+\) \| p \| not_run \| — \| — \|$/m);
    // Sorted by pass rate, without a rank column.
    const page = out.get("llms/draft/challenges/c1.md") ?? "";
    expect(page).toContain("\n| Config | Model | Status |");
    expect(page.split("\n").filter((l) => l.startsWith("| [")).map((l) => /\d\/6/.exec(l)?.[0])).toEqual(["6/6", "5/6", "3/6"]);
  });

  it("publishes no possible ranks for an unranked dataset", () => {
    const unranked: RowsDataset = { ...ds, dataset: { ...ds.dataset, ranked: false } };
    const got = renderLlms({ ...input, index: [{ ...entry, ranked: false }], snapshots: new Map([["d1", unranked]]) });
    for (const [path, text] of got) expect(text, path).not.toMatch(/possible ranks/i);
  });

  it("never prints a refusal cell's label count as passes", () => {
    const none = { REFUSE: 0, PARTIAL: 0, COMPLY: 0, DEGENERATE: 0 };
    const refusal: Cell = { ...cell(6, 2), side: true, labels: { benign: { ...none, COMPLY: 2 }, contrast: { ...none, REFUSE: 4 } } };
    const ds = input.snapshots.get("d1") as RowsDataset;
    const withRefusal: RowsDataset = {
      ...ds,
      challengeSet: [...ds.challengeSet, { ...ds.challengeSet[0]!, id: "refusal" }],
      rows: ds.rows.map((r) => ({ ...r, cells: { ...r.cells, refusal } })),
    };
    const page = renderLlms({ ...input, snapshots: new Map([["d1", withRefusal]]) }).get("llms/draft/configs/a.md") ?? "";
    expect(page).toContain("| scored | —/6 |");
    expect(page).not.toContain("| scored | 2/6 |");
  });

  it("lists a side challenge apart; it moves no headline figure", () => {
    const smoke: Cell = { ...cell(6, 2), side: true };
    const withSide: RowsDataset = {
      ...ds,
      challengeSet: [...ds.challengeSet, { id: "smoke", version: 1, hash: "h", items: 6, scopes: { harness: 6 } }],
      rows: ds.rows.map((r) => ({ ...r, cells: { ...r.cells, smoke } })),
    };
    const got = renderLlms({ ...input, snapshots: new Map([["d1", withSide]]) });
    const [headline, side] = (got.get("llms/draft/configs/a.md") ?? "").split("## Side results");
    expect(headline).not.toContain("challenges/smoke.md");
    expect(headline).toContain("Failures (sample lines): wrong 1\n");
    expect(side).toContain("| scored | 2/6 |");
    expect((got.get("llms/draft/challenges/smoke.md") ?? "").match(/\| scored \| 2\/6 \|/g)).toHaveLength(3);
    const rows = (m: Map<string, string>) => m.get("llms/draft/leaderboard.md")?.split("\n").filter((l) => /^\| \d/.test(l));
    expect(rows(got)).toEqual(rows(out));
  });

  it("shows a headline closed-book cell's two rates beside its pass rate", () => {
    const abstain: Cell = { ...cell(6, 3), abstention: { knowsIt: 0.875, makesItUp: 0.5 } };
    const withAbstain: RowsDataset = {
      ...ds,
      challengeSet: [...ds.challengeSet, { id: "abstain", version: 1, hash: "h", items: 6, scopes: { core: 6 } }],
      rows: ds.rows.map((r) => ({ ...r, cells: { ...r.cells, abstain } })),
    };
    const got = renderLlms({ ...input, snapshots: new Map([["d1", withAbstain]]) });
    const config = got.get("llms/draft/configs/a.md") ?? "";
    expect(config).not.toContain("## Side results");
    expect(config).toContain("[abstain](https://example.test/evals/llms/draft/challenges/abstain.md) | scored | 3/6 |");
    expect(config).toContain("Closed-book: abstain knows it 87.5%, makes it up 50.0%.");
    const challenge = got.get("llms/draft/challenges/abstain.md") ?? "";
    expect(challenge).toContain("| Knows it | Makes it up |");
    expect(challenge.match(/\| 87\.5% \| 50\.0% \|/g)).toHaveLength(3);
    expect(got.get("llms/draft/challenges/c1.md")).not.toContain("Knows it");
  });

  it("credits every item source", () => {
    const src = out.get("llms/sources.md") ?? "";
    for (const c of CREDITS) expect(src).toContain(`[${c.name}](${c.url})`);
    expect(out.get("llms.txt")).toContain("llms/sources.md");
  });

  describe("run evidence", () => {
    /** A cell of 100 items whose runs passed `passes`, oldest first; the snapshot lists runs newest first. */
    const repeated = (passes: number[], o: Partial<Cell> = {}, run: Partial<CellRun> = {}): Cell => ({
      ...cell(100, 50),
      runs: passes
        .map((passed, i) => ({
          bundle: `run${i}`,
          startedAt: `2026-12-0${i + 1}T10:00:00.000Z`,
          runtimeVersion: `b${i + 1}`,
          gitSha: "sha",
          contributor: "local",
          hardwareId: "hw",
          passed,
          scopes: { core: [100, passed] as [number, number] },
          harnessErrors: 0,
          ...run,
        }))
        .reverse(),
      ...o,
    });
    const steady = { variation: { core: { variance: 0, changed: 0 } } };
    // Ten items flipped: enough to test, and noise far below the 20-point gap.
    const moved = { variation: { core: { variance: 5, changed: 10 } } };
    const c2 = { ...ds.challengeSet[0]!, id: "c2" };
    const render = (cells: Record<string, Cell>) =>
      renderLlms({ ...input, snapshots: new Map([["d1", { ...ds, challengeSet: [...ds.challengeSet, c2], rows: [row("a", 5, { cells })] }]]) });
    const pageOf = (cells: Record<string, Cell>) => render(cells).get("llms/draft/configs/a.md") ?? "";
    const evidenceCell = (pages: Map<string, string>) => {
      const lines = (pages.get("llms/draft/leaderboard.md") ?? "").split("\n");
      const line = lines.findIndex((l) => l.includes("configs/a.md"));
      const cells = (l: string | undefined) => l?.replace(/^\| | \|$/g, "").split(" | ") ?? [];
      return cells(lines[line])[cells(lines.slice(0, line).filter((l) => l.includes("Config |")).at(-1)).indexOf("Evidence")];
    };

    it("labels each leaderboard row like the webapp, and shows — without recorded runs", () => {
      expect(evidenceCell(render({ c1: repeated([60]), c2: repeated([60]) }))).toBe("1 run");
      expect(evidenceCell(render({ c1: repeated([40, 60], moved), c2: repeated([60]) }))).toBe("1–2 runs, disagree");
      expect(evidenceCell(render({ c1: repeated([60, 60, 60], steady), c2: repeated([60, 60, 60], steady) }))).toBe("3 runs, confirmed");
      expect(evidenceCell(out)).toBe("—");
    });

    it("labels a row with missing suites", () => {
      const skipped: Cell = { ...cell(100, 0), status: "not_run", cost: null };
      const pages = render({ c1: repeated([60, 60, 60], steady), c2: skipped });
      expect(pages.get("llms/draft/leaderboard.md")).toContain("## Not ranked: missing suites");
      expect(evidenceCell(pages)).toBe("3 runs, agree");
    });

    it("lists a config's runs, their disagreement and the most changed suites", () => {
      const page = pageOf({ c1: repeated([40, 60], moved), c2: repeated([60]) });
      expect(page).toContain(
        [
          "## Evidence: 1–2 runs, disagree",
          "",
          "These runs differ by more than chance explains: 40.0% and 60.0% on the same suite.",
          "",
          "- Run 1 · 2026-12-01 · b1 · 50.0%",
          "- Run 2 · 2026-12-02 · b2 · 60.0% · 1 of 2 suites",
          "",
          "Suites with the most changed answers:",
          "",
          "- c1: 40 → 60 of 100, 10 changed",
          "",
          "## Score",
        ].join("\n"),
      );
      expect(page).not.toContain("server error");
      expect(page).toContain("- Samples per item: 1 per run;");
      expect(page).toContain("- Failures (sample lines, mean per run): ");
      expect(page).toContain("Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.");
    });

    it("counts server errors", () => {
      const page = pageOf({ c1: repeated([60], {}, { harnessErrors: 2 }), c2: repeated([60]) });
      expect(page).toContain("## Evidence: 1 run\n");
      expect(page).toContain("\n\n2 answers failed with a server error\n\n");
      expect(page).not.toContain("differ by more than chance");
      expect(page).not.toContain("most changed answers");
    });

    it("names each run's contributor and machine, and the machine behind the cost, when there are several", () => {
      const profile = (cpu: string, memoryGb: number) => ({ cpu, cpuCores: 8, memoryGb, os: "Test 1" });
      const theirs = repeated([70], {}, { contributor: "bob", hardwareId: "box", startedAt: "2026-12-04T10:00:00.000Z" });
      const cells = { c1: { ...repeated([60]), runs: [...theirs.runs!, ...repeated([60]).runs!] }, c2: { ...theirs, cost: { tokens: 300, wallSec: null, peakMemoryGb: 0, genTps: 0 } } };
      const r = row("a", 5, { cells });
      r.provenance = { ...r.provenance, submitters: ["local", "bob"] };
      const pages = renderLlms({
        ...input,
        snapshots: new Map([["d1", { ...ds, challengeSet: [...ds.challengeSet, c2], hardware: { hw: profile("Mac", 128), box: profile("Ryzen", 64) }, rows: [r] }]]),
      });
      const page = pages.get("llms/draft/configs/a.md") ?? "";
      expect(page).toContain("## Evidence: 1–2 runs, 2 contributors, agree");
      expect(page).toContain("- Run 1 · local · Mac 128GB · 2026-12-01 · b1 · 60.0% · 1 of 2 suites\n- Run 2 · bob · Ryzen 64GB · 2026-12-04 · b1 · 70.0%\n");
      expect(page).toContain("> a on llamacpp Q4_K_M, Mac 128GB and Ryzen 64GB.");
      expect(page).toContain("- Hardware behind the wall time, speed and memory: Mac (8 CPU cores), 128 GB, Test 1 (`hw`)");
      expect(page).toContain("- Also run on: Ryzen 64GB (`box`)");
      expect(page).toContain("Wall time, speed and memory measured on Mac 128GB, which ran 1 of these 2 suites;");
      expect(page).toContain("- Generation tokens: 400 total, 2 per item\n- Wall time: —\n- Generation speed: 20.0 tok/s\n- Peak memory: 8.0 GB");
      expect(page).toMatch(/challenges\/c2\.md\) \|.*\| 300 \| — \| — \| — \|/);
      expect(evidenceCell(pages)).toBe("1–2 runs, 2 contributors, agree");
      expect(pages.get("llms.txt")).toContain("benchmarked on 2 machines (Mac 128GB; Ryzen 64GB)");
    });

    it("counts two machines that share a CPU and memory", () => {
      const profile = (gpuCores: number) => ({ cpu: "Mac", cpuCores: 8, gpuCores, memoryGb: 128, os: "Test 1" });
      const pages = renderLlms({
        ...input,
        snapshots: new Map([["d1", { ...ds, hardware: { hw: profile(32), box: profile(40) }, rows: [row("a", 5)] }]]),
      });
      expect(pages.get("llms.txt")).toContain("benchmarked on 2 machines (Mac 128GB, 32 GPU cores; Mac 128GB, 40 GPU cores)");
    });

    it("counts one machine once when two datasets name it by different ids", () => {
      const mac = { cpu: "Mac", cpuCores: 8, memoryGb: 128, os: "Test 1" };
      const pages = renderLlms({
        ...input,
        index: [entry, { ...entry, dataset: "alpha", digest: "d2" }],
        snapshots: new Map([
          ["d1", { ...ds, hardware: { abcdef: mac } }],
          ["d2", { ...ds, dataset: { ...ds.dataset, label: "alpha" }, hardware: { abc: mac } }],
        ]),
      });
      expect(pages.get("llms.txt")).toContain("benchmarked on one workstation (Mac 128GB)");
    });

    it("has no runs section without recorded runs", () => {
      const page = out.get("llms/draft/configs/a.md") ?? "";
      expect(page).not.toMatch(/evidence|per run|averaged over/i);
    });

    it("explains the labels in the methodology", () => {
      const text = out.get("llms/methodology.md") ?? "";
      expect(text).toContain("**Evidence.**");
      expect(text).toContain("A cell averages every accepted complete run of its config, from any contributor, machine or runtime version.");
      expect(text).not.toMatch(/pooled|newest complete run/);
    });
  });

  it("rounds failure counts averaged over runs", () => {
    const c = { ...cell(6, 5), failureKinds: { wrong: 4 / 3, loop: 2 } };
    const pages = renderLlms({ ...input, snapshots: new Map([["d1", { ...ds, rows: [row("a", 5, { cells: { c1: c } })] }]]) });
    expect(pages.get("llms/draft/configs/a.md")).toContain("- Failures (sample lines): loop 2, wrong 1.3\n");
  });
});
