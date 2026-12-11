import { describe, expect, it } from "vitest";
import type { Row, RowsDataset } from "./rows";
import { variantLine, variantTitle } from "./variant-line";

const row = {
  artifact: "mlx-community/Qwen3.8-27B-4bit",
  runtime: "omlx",
  quant: "4bit",
  temperature: 1,
  hardwareId: "hw",
  variant: { maxTokens: "32768", runtime: "omlx" },
} as unknown as Row;
const ds = { hardware: {} } as unknown as RowsDataset;

describe("variantLine", () => {
  it("is runtime · quant · temperature, then the fields that differ from siblings; no org", () => {
    expect(variantLine(row, ds)).toBe("omlx · 4bit · t1 · maxTokens 32768");
  });
  it("labels reasoning fields", () => {
    const r = { ...row, variant: { thinking: "false", reasoningEffort: "low", reasoningBudget: "64" } } as unknown as Row;
    expect(variantLine(r, ds)).toBe("omlx · 4bit · t1 · think off · effort low · budget 64");
  });
  it("hovers with the artifact repo and the full line", () => {
    expect(variantTitle(row, ds)).toBe("mlx-community/Qwen3.8-27B-4bit · omlx · 4bit · t1 · maxTokens 32768");
  });
});
