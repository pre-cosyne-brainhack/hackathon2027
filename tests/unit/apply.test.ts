// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { CLOSED_STATE, applyState } from "../../src/lib/applications";
import { renderApply } from "../../src/ui/apply";

function build() {
  const applyLinks = [document.createElement("a"), document.createElement("a")];
  const applyStatus = document.createElement("p");
  return { applyLinks, applyStatus };
}

describe("renderApply", () => {
  it("leaves every call to action disabled while applications are closed", () => {
    const els = build();
    renderApply(els, CLOSED_STATE);
    for (const link of els.applyLinks) {
      expect(link.hasAttribute("href")).toBe(false);
      expect(link.getAttribute("aria-disabled")).toBe("true");
      expect(link.textContent).toBe(CLOSED_STATE.label);
    }
    expect(els.applyStatus.textContent).toBe(CLOSED_STATE.status);
  });

  it("points every call to action at the form once applications open, and back again", () => {
    const els = build();
    renderApply(els, applyState("https://forms.example/apply"));
    for (const link of els.applyLinks) {
      expect(link.getAttribute("href")).toBe("https://forms.example/apply");
      expect(link.hasAttribute("aria-disabled")).toBe(false);
      expect(link.textContent).toBe("Apply now");
    }

    renderApply(els, CLOSED_STATE);
    for (const link of els.applyLinks) {
      expect(link.hasAttribute("href")).toBe(false);
      expect(link.getAttribute("aria-disabled")).toBe("true");
    }
  });
});
