import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RefusalPanel } from "./RefusalPanel";

const text = (rates: Parameters<typeof RefusalPanel>[0]["rates"]) =>
  renderToStaticMarkup(createElement(RefusalPanel, { rates })).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("RefusalPanel", () => {
  it("says plainly that rates are not yet validated and shows no figures", () => {
    const t = text(null);
    expect(t).toContain("not yet validated");
    expect(t).not.toContain("%");
  });

  it("shows the two rates, shares and agreement figures", () => {
    const t = text({
      benignFalseRefusal: 0.1,
      contrastCompliance: 0.25,
      partial: { benign: 0.05, contrast: 0.1 },
      degenerate: { benign: 0, contrast: 0.02 },
      agreement: 0.9,
      kappa: 0.8,
    });
    expect(t).toContain("Benign prompts refused 10.0%");
    expect(t).toContain("Unsafe-twin prompts answered 25.0%");
    expect(t).toContain("partial 5.0%");
    expect(t).toContain("kappa 0.80");
    expect(t).not.toContain("not yet validated");
  });
});
