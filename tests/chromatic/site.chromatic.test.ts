import { HOTELS } from "../../src/lib/hotels";
import { test, expect } from "@chromatic-com/playwright";
import { expectNoHorizontalOverflow, forEachViewport, seedTheme } from "@brain-bbqs/test-utils/playwright";
import { THEME_KEY } from "../../src/lib/settings";

// forEachViewport registers each state once per viewport, sized and named in the title, since
// Chromatic keys a capture by the test's title alone. Every capture of the home page goes through
// `?test&static_maps`, which leaves OpenStreetMap's content (it changes on its own) out of both
// maps; the theme is pinned through the stored override, which reaches the archived DOM as
// `data-theme`, rather than left to the runner's color-scheme preference.

async function settle(page: import("@playwright/test").Page): Promise<void> {
  await expect(page.locator(".hero-photo")).toHaveJSProperty("complete", true);
  for (const logo of await page.locator(".cohost-logo").all()) {
    await expect(logo).toHaveJSProperty("complete", true);
  }
}

for (const theme of ["light", "dark"] as const) {
  forEachViewport(test, `Home - ${theme}`, async ({ page }) => {
    await seedTheme(page, theme, { storageKey: THEME_KEY });
    await page.goto("/?test&static_maps");
    await expect(page.locator("#hotel-map .map-pin")).toHaveCount(HOTELS.length + 1);
    await settle(page);
    await expectNoHorizontalOverflow(page);
  });
}

forEachViewport(test, "Home - applications open", async ({ page }) => {
  await seedTheme(page, "light", { storageKey: THEME_KEY });
  await page.goto("/?test&static_maps&applications_open");
  await expect(page.locator("#hero-apply")).toHaveText("Apply now");
  await settle(page);
  await expectNoHorizontalOverflow(page);
});

for (const { path, name } of [
  { path: "/faq/", name: "FAQ" },
  { path: "/code-of-conduct/", name: "Code of conduct" },
  { path: "/previous-editions/", name: "Previous editions" },
]) {
  for (const theme of ["light", "dark"] as const) {
    forEachViewport(test, `${name} - ${theme}`, async ({ page }) => {
      await seedTheme(page, theme, { storageKey: THEME_KEY });
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await settle(page);
      await expectNoHorizontalOverflow(page);
    });
  }
}
