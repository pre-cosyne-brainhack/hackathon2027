// @vitest-environment jsdom
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import { describe, expect, it } from "vitest";
import { APPLICATION_URL, CLOSED_STATE, applyState } from "../../src/lib/applications";
import { renderApply } from "../../src/ui/apply";

function build() {
  const applyLink = document.createElement("a");
  const applyStatus = document.createElement("p");
  return { applyLink, applyStatus };
}

describe("renderApply", () => {
  it("leaves the call to action disabled while applications are closed", () => {
    const els = build();
    renderApply(els, CLOSED_STATE);
    expect(els.applyLink.hasAttribute("href")).toBe(false);
    expect(els.applyLink.getAttribute("aria-disabled")).toBe("true");
    expect(els.applyLink.textContent).toBe(CLOSED_STATE.label);
    expect(els.applyStatus.innerHTML).toBe(CLOSED_STATE.status.join("<br>"));
  });

  it("points the call to action at the form once applications open, and back again", () => {
    const els = build();
    renderApply(els, applyState("https://forms.example/apply"));
    expect(els.applyLink.getAttribute("href")).toBe("https://forms.example/apply");
    expect(els.applyLink.hasAttribute("aria-disabled")).toBe(false);
    expect(els.applyLink.textContent).toBe("Apply now");
    expect(els.applyStatus.innerHTML).toBe("Applications are open.<br>Apply by January 10, 2027 for priority review.");

    renderApply(els, CLOSED_STATE);
    expect(els.applyLink.hasAttribute("href")).toBe(false);
    expect(els.applyLink.getAttribute("aria-disabled")).toBe("true");
    expect(els.applyStatus.innerHTML).toBe(CLOSED_STATE.status.join("<br>"));
  });

  it("writes the same status lines the page ships with, so it reads the same without scripts", () => {
    const page = new DOMParser().parseFromString(readIndexHtml(), "text/html");
    const lines = Array.from(page.querySelector("#apply-status")?.childNodes ?? [])
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent?.trim());
    expect(lines).toEqual(applyState(APPLICATION_URL).status);
  });

  it("ships the call to action already pointing where the script points it", () => {
    const page = new DOMParser().parseFromString(readIndexHtml(), "text/html");
    const link = page.querySelector("#apply-cta");
    expect(link?.getAttribute("href")).toBe(APPLICATION_URL);
    expect(link?.textContent.trim()).toBe(applyState(APPLICATION_URL).label);
  });
});
