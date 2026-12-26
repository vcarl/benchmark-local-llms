import { describe, expect, it } from "vitest";
import { CREDITS } from "../lib/credits";
import { scopeRow } from "../lib/model";
import type { Cell, Row, RowsDataset } from "../lib/rows";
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

  it("rounds failure counts averaged over runs", () => {
    const c = { ...cell(6, 5), failureKinds: { wrong: 4 / 3, loop: 2 } };
    const pages = renderLlms({ ...input, snapshots: new Map([["d1", { ...ds, rows: [row("a", 5, { cells: { c1: c } })] }]]) });
    expect(pages.get("llms/draft/configs/a.md")).toContain("- Failures (sample lines): loop 2, wrong 1.3\n");
  });
});
