// The daily check of the live site (see .github/workflows/production-check.yml). Unlike the
// integration tests, which test a fresh build, these visit what visitors get, and so catch what
// breaks with no commit here: a deploy that did not happen, an asset that stopped loading, a map
// service that changed, an outside link that moved or died.
// Paths are relative ("faq/", not "/faq/"), so they resolve under the site's base URL.
import { HOTELS } from "../../src/lib/hotels";
import { test, expect, type Page } from "@playwright/test";

const PAGES = [
  { path: "./", title: "Pre-COSYNE Brainhack 2027" },
  { path: "faq/", title: "Frequently asked questions" },
  { path: "code-of-conduct/", title: "Code of conduct" },
];

/** Hosts that refuse automated visitors outright, so a refusal from them says nothing about the link. */
const BOT_REFUSALS = new Set([401, 403, 429, 999]);

/**
 * Some hosts (canada.ca, behind Akamai) never answer automated visitors from cloud runners rather than refusing
 * them, so a timeout is noted in the report instead of failing the check; a dead host fails to resolve or connect.
 */
function isTimeout(error: unknown): boolean {
  return error instanceof Error && /Timeout \d+ms exceeded/.test(error.message);
}

/** Records what went wrong while a page loaded: script errors, console errors and failed requests. */
function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`script error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console error: ${message.text()}`);
  });
  page.on("requestfailed", (request) => {
    problems.push(`request failed: ${request.url()} (${request.failure()?.errorText ?? "unknown"})`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  return problems;
}

/** Scrolls through the page, so lazily loaded content (the venue map) loads too. */
async function scrollThrough(page: Page): Promise<void> {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(100);
  }
  await page.waitForLoadState("networkidle");
}

for (const { path, title } of PAGES) {
  test(`${path} loads cleanly, with every image and request intact`, async ({ page }) => {
    const problems = watch(page);
    const response = await page.goto(path);
    expect(response?.status(), `${path} answered`).toBe(200);
    await expect(page.locator("h1")).toHaveText(title);
    await scrollThrough(page);

    const brokenImages = await page
      .locator("img")
      .evaluateAll((images) =>
        (images as HTMLImageElement[])
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => image.currentSrc || image.src),
      );
    expect(brokenImages, "images that did not load").toEqual([]);
    expect(problems, "errors while loading").toEqual([]);
  });
}

test("the hotel map draws its pins over OpenStreetMap's tiles", async ({ page }) => {
  await page.goto("./#stay");
  await scrollThrough(page);
  const map = page.locator("#hotel-map");
  await expect(map.locator(".map-pin")).toHaveCount(HOTELS.length + 1);
  await expect
    .poll(() =>
      map
        .locator("img.leaflet-tile")
        .evaluateAll((tiles) => (tiles as HTMLImageElement[]).filter((tile) => tile.naturalWidth > 0).length),
    )
    .toBeGreaterThan(0);
});

test("the venue map's embed loads", async ({ page }) => {
  const embed = page.waitForResponse((response) =>
    response.url().startsWith("https://www.openstreetmap.org/export/embed.html"),
  );
  await page.goto("./#venue");
  await scrollThrough(page);
  expect((await embed).status()).toBe(200);
});

test("every outside link still answers", async ({ page, request }) => {
  test.setTimeout(180_000);
  const links = new Set<string>();
  for (const { path } of PAGES) {
    await page.goto(path);
    const hrefs = await page
      .locator('a[href^="http"]')
      .evaluateAll((anchors) => (anchors as HTMLAnchorElement[]).map((anchor) => anchor.href));
    for (const href of hrefs) links.add(href.split("#")[0]);
  }

  const dead: string[] = [];
  for (const link of links) {
    try {
      const response = await request.get(link, { timeout: 30_000, maxRedirects: 10 });
      if (response.status() >= 400 && !BOT_REFUSALS.has(response.status())) dead.push(`${response.status()} ${link}`);
    } catch (error) {
      if (isTimeout(error)) {
        test.info().annotations.push({ type: "timed out", description: link });
        continue;
      }
      dead.push(`${error instanceof Error ? error.message.split("\n")[0] : String(error)} ${link}`);
    }
  }
  expect(dead, `outside links that no longer answer (of ${links.size} checked)`).toEqual([]);
});
