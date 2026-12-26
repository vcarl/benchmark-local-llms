import { describe, expect, it } from "vitest";
import type { RankRange } from "../../../src/stats/rank-ranges";
import type { ScopedRow, Standing } from "./model";
import type { RowsDataset } from "./rows";
import { barSpan, costSource, missingLabel, rankCell, rankText } from "./ranking-list";

const range = (o: Partial<RankRange>): RankRange => ({ lo: 1, hi: 4, wins: 18, losses: 0, position: 1, field: 22, ...o });
const row = (rowId: string, complete = true) => ({ row: { rowId, modelKey: "m" }, complete }) as ScopedRow;

it("rankText is a range, or one number when lo equals hi", () => {
  expect(rankText(range({}))).toBe("1–4");
  expect(rankText(range({ hi: 1 }))).toBe("1");
});

it("barSpan gives each rank one slot of the field", () => {
  expect(barSpan(range({ lo: 2, hi: 3, position: 2, field: 4 }))).toEqual({ left: 25, width: 50, mark: 37.5 });
  expect(barSpan(range({ lo: 1, hi: 1, position: 1, field: 1 }))).toEqual({ left: 0, width: 100, mark: 50 });
});

describe("rankCell", () => {
  const model = range({});
  const own = range({ lo: 2, hi: 3, field: 3 });
  const s: Standing = {
    models: new Map([["best", model]]),
    configs: new Map([
      ["best", range({ hi: 1, field: 3 })],
      ["other", own],
    ]),
    leaders: new Map([["m", "best-config"]]),
  };
  it("a representative shows its range among models, wherever it is listed", () => {
    expect(rankCell(row("best"), false, s)).toEqual({ text: "1–4", range: model });
    expect(rankCell(row("best"), true, s)).toEqual({ text: "1–4", range: model });
  });
  it("another config leading its group names the config that ranks the model", () => {
    expect(rankCell(row("other"), false, s)).toEqual({ text: "—", title: "This model is ranked by best-config" });
  });
  it("an expanded config shows its range among the model's configs", () => {
    expect(rankCell(row("other"), true, s)).toEqual({ text: "2–3", range: own, title: "Among this model's 3 configs" });
  });
  it("an incomplete row has no rank, and an unranked dataset shows nothing", () => {
    expect(rankCell(row("part", false), true, s)).toEqual({ text: "—" });
    expect(rankCell(row("best"), false, { models: new Map(), configs: new Map(), leaders: new Map() })).toEqual({ text: "" });
  });
});

it("missingLabel counts models, or configs when ungrouped", () => {
  expect(missingLabel(12, true, false)).toBe("Show 12 models with missing suites");
  expect(missingLabel(1, false, true)).toBe("Hide 1 config with missing suites");
});

it("costSource names the machine, and the suites it ran when others ran more", () => {
  const ds = { hardware: { hw: { cpu: "Apple M5 Max", memoryGb: 128 } } } as unknown as RowsDataset;
  const r = (timedSuites: number) => ({ row: { hardwareId: "hw" }, challenges: [15, 24], timedSuites }) as ScopedRow;
  expect(costSource(r(15), ds)).toBe("Wall time, speed and memory measured on Apple M5 Max 128GB");
  expect(costSource(r(3), ds)).toBe("Wall time, speed and memory measured on Apple M5 Max 128GB, which ran 3 of these 15 suites");
});
