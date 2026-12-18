// @vitest-environment jsdom
// Boots the real src/main.ts against the real index.html markup and drives what it wires up (the
// application state and the theme toggle). Besides covering main.ts, this guards the
// index.html/elements.ts id contract: getElements() throws on import if any registered id is
// missing from the page.
import { throwingStorage } from "@brain-bbqs/test-utils/vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { APPLICATION_URL, applyState } from "../../src/lib/applications";
import { CURRENCY_KEY, DISTANCE_KEY, THEME_KEY } from "../../src/lib/settings";
import { bootMain, el } from "./helpers/mainHarness";

beforeAll(async () => {
  await bootMain();
});

describe("main.ts boot", () => {
  it("points the call to action at the application form", () => {
    expect(el("apply-cta").getAttribute("href")).toBe(APPLICATION_URL);
    expect(el("apply-cta").hasAttribute("aria-disabled")).toBe(false);
    expect(el("apply-cta").textContent).toBe(applyState(APPLICATION_URL).label);
  });

  it("loads both maps' OpenStreetMap content", () => {
    expect(el<HTMLIFrameElement>("venue-map").getAttribute("src")).toMatch(/^https:\/\/www\.openstreetmap\.org\//);
    expect(el("hotel-map").querySelectorAll(".leaflet-tile-pane .leaflet-layer")).toHaveLength(1);
  });

  it("shows the unit toggles, on kilometers and Canadian dollars", () => {
    expect(el("unit-controls").hidden).toBe(false);
    expect(el("distance-toggle").querySelector('[data-distance="km"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(el("currency-toggle").querySelector('[data-currency="CAD"]')?.getAttribute("aria-pressed")).toBe("true");
  });

  it("leaves the address alone in the page's own units", () => {
    expect(window.location.search).toBe("");
  });

  it("switches every rate to US dollars from the toggle, remembers the choice, and puts it in the address", () => {
    const price = (): string | null | undefined => el("stay").querySelector('[data-stat="price"]')?.textContent;
    el("currency-toggle").querySelector<HTMLButtonElement>('[data-currency="USD"]')?.click();
    expect(price()).toMatch(/^~US\$/);
    expect(localStorage.getItem(CURRENCY_KEY)).toBe("USD");
    expect(window.location.search).toBe("?currency=USD");
    el("currency-toggle").querySelector<HTMLButtonElement>('[data-currency="CAD"]')?.click();
    expect(price()).toMatch(/^~CA\$/);
    expect(window.location.search).toBe("");
  });

  it("switches every distance to miles from the toggle, keeping the currency, and remembers the choice", () => {
    const stat = (name: string): string | null | undefined =>
      el("stay").querySelector(`[data-stat="${name}"]`)?.textContent;
    el("distance-toggle").querySelector<HTMLButtonElement>('[data-distance="mi"]')?.click();
    expect(stat("distance")).toMatch(/^\d+\.\d mi$/);
    expect(stat("price")).toMatch(/^~CA\$/);
    expect(localStorage.getItem(DISTANCE_KEY)).toBe("mi");
    el("distance-toggle").querySelector<HTMLButtonElement>('[data-distance="km"]')?.click();
    expect(stat("distance")).toMatch(/^\d+\.\d km$/);
  });

  it("shows the schedule's print and calendar buttons", () => {
    expect(el("schedule-actions").hidden).toBe(false);
  });

  it("says applications are open", () => {
    expect(el("apply-status").innerHTML).toBe(applyState(APPLICATION_URL).status.join("<br>"));
  });

  it("flips the theme from the header toggle and remembers the choice", () => {
    // The matchMedia stub reports a light OS preference and nothing is stored, so the first
    // click lands on dark.
    el("theme-toggle").click();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    el("theme-toggle").click();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
  });

  it("still flips the theme when storage refuses the write, and warns rather than throws", () => {
    const restoreStorage = throwingStorage();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      el("theme-toggle").click();
      expect(document.documentElement.dataset.theme).toBe("dark");
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith("Could not save theme preference:", expect.any(Error));
    } finally {
      restoreStorage();
      warn.mockRestore();
    }
  });
});
