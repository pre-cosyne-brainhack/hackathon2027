// @vitest-environment jsdom
// Boots src/page.ts against the FAQ page: the shared shell (the theme toggle) and nothing more.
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
});
