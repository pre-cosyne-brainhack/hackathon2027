// @vitest-environment jsdom
// Boots src/page.ts against the FAQ page: the shared shell (the theme toggle) and the links to
// single questions.
import { beforeAll, describe, expect, it } from "vitest";
import { THEME_KEY } from "../../src/lib/settings";
import { bootPage, el } from "./helpers/pageHarness";

beforeAll(async () => {
  await bootPage("/faq/");
});

describe("page.ts boot", () => {
  it("flips the theme from the header toggle, under the same key as the home page", () => {
    el("theme-toggle").click();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
  });

  it("prints in the light theme, then puts the visitor's theme back", () => {
    expect(document.documentElement.dataset.theme).toBe("dark");
    window.dispatchEvent(new Event("beforeprint"));
    expect(document.documentElement.dataset.theme).toBe("light");
    window.dispatchEvent(new Event("afterprint"));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("leaves no theme set after printing when none was set before", () => {
    document.documentElement.removeAttribute("data-theme");
    window.dispatchEvent(new Event("beforeprint"));
    expect(document.documentElement.dataset.theme).toBe("light");
    window.dispatchEvent(new Event("afterprint"));
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
  });

  it("opens the question a link names", () => {
    const visa = el("visa") as HTMLDetailsElement;
    expect(visa.open).toBe(false);
    window.location.hash = "#visa";
    window.dispatchEvent(new Event("hashchange"));
    expect(visa.open).toBe(true);
  });
});
