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

// The SVG the hotel map draws its metro lines on reaches past the map's edges, where the map clips
// it, but the shared check measures every element whether clipped or not. It is hidden for the check
// alone and shown again before the test ends, when the snapshot is taken.
async function expectNoOverflow(page: import("@playwright/test").Page): Promise<void> {
  const style = await page.addStyleTag({ content: ".leaflet-overlay-pane { display: none; }" });
  await expectNoHorizontalOverflow(page);
  await style.evaluate((node) => node.remove());
}

for (const theme of ["light", "dark"] as const) {
  forEachViewport(test, `Home - ${theme}`, async ({ page }) => {
    await seedTheme(page, theme, { storageKey: THEME_KEY });
    await page.goto("/?test&static_maps");
    await expect(page.locator("#hotel-map .map-pin")).toHaveCount(HOTELS.length + 1);
    await settle(page);
    await expectNoOverflow(page);
  });
}

forEachViewport(test, "Home - applications open", async ({ page }) => {
  await seedTheme(page, "light", { storageKey: THEME_KEY });
  await page.goto("/?test&static_maps&applications_open");
  await expect(page.locator("#apply-cta")).toHaveText("Apply now");
  await settle(page);
  await expectNoOverflow(page);
});

for (const { path, name } of [
  { path: "/faq/", name: "FAQ" },
  { path: "/code-of-conduct/", name: "Code of conduct" },
]) {
  for (const theme of ["light", "dark"] as const) {
    forEachViewport(test, `${name} - ${theme}`, async ({ page }) => {
      await seedTheme(page, theme, { storageKey: THEME_KEY });
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await settle(page);
      await expectNoOverflow(page);
    });
  }
}
