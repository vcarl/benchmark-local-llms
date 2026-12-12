import { describe, expect, it } from "vitest";
import type { ResolvedConfiguration } from "../../config/configurations.js";
import { digestOf } from "../../store/digest.js";
import { bundleConfig } from "../run-challenge.js";

const base: ResolvedConfiguration = {
  id: "c",
  artifact: "org/model",
  runtime: "omlx",
  quant: "4bit",
  temperature: 0.7,
  systemPrompt: "direct",
  systemPromptText: "Be concise.",
  maxTokens: 1000,
};

// Captured from the code before the reasoning fields existed.
const BEFORE = "7d2f116ab231a421bca34f599b6441e7e301a5e1c6bb60eaa9431103703f3b65";

describe("config digest with reasoning fields", () => {
  it("is unchanged when the fields are unset", () => {
    expect(digestOf(bundleConfig(base, "w"))).toBe(BEFORE);
    expect(Object.keys(bundleConfig(base, "w"))).not.toContain("thinking");
  });
  it("changes with each field", () => {
    const ds = [
      { thinking: true },
      { thinking: false },
      { reasoningEffort: "low" },
      { reasoningBudget: 0 },
    ].map((x) => digestOf(bundleConfig({ ...base, ...x }, "w")));
    expect(new Set([BEFORE, ...ds]).size).toBe(5);
  });
});
