import { describe, expect, it } from "vitest";
import { placeTip } from "./tip-position";

describe("placeTip", () => {
  it("prefers below-right of the cursor", () => {
    expect(placeTip(10, 10, 100, 50, 500, 400)).toEqual({ left: 22, top: 22 });
  });
  it("flips left/up near the right/bottom edge", () => {
    expect(placeTip(450, 380, 100, 50, 500, 400)).toEqual({ left: 338, top: 318 });
  });
  it("clamps when it fits on neither side", () => {
    expect(placeTip(20, 20, 300, 300, 250, 250)).toEqual({ left: 0, top: 0 });
  });
});
