import { test, expect } from "@playwright/test";
import { VIEWPORTS, expectNoHorizontalOverflow, seedTheme } from "@brain-bbqs/test-utils/playwright";
import { HOTELS } from "../../src/lib/hotels";
import { THEME_KEY } from "../../src/lib/settings";

test.describe("Pre-COSYNE Brainhack 2027 site", () => {
  test("renders the event and every section the navigation links to", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Pre-COSYNE Brainhack 2027");
    await expect(page.locator("h1")).toHaveText("Pre-COSYNE Brainhack 2027");
    await expect(page.locator(".hero-facts")).toContainText("March 9–10, 2027");
    await expect(page.locator(".header-logo")).toBeVisible();
    await expect(page.locator(".hero-photo")).toHaveJSProperty("complete", true);
    const sections = page.locator("main > section");
    await expect(sections.first()).toHaveAttribute("aria-label", "At a glance");
    await expect(sections.first().locator("dt")).toHaveText(["Who", "What", "When", "Where"]);
    await expect(sections.nth(1)).toHaveId("apply");

    const anchors = await page
      .locator('.page-nav a[href^="#"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    expect(anchors.length).toBeGreaterThan(0);
    for (const anchor of anchors) {
      await expect(page.locator(anchor)).toBeVisible();
    }
  });

  test("embeds a map of the venue", async ({ page }) => {
    await page.goto("/#venue");
    const map = page.locator("iframe.venue-map");
    await expect(map).toBeVisible();
    await expect(map).toHaveAttribute("src", /openstreetmap\.org\/export\/embed\.html.*marker=45\.52947/);
    await expect(map).toHaveAttribute("title", /Mila/);
  });

  test("pins the hotels on a map, revealing each one's distance and price on hover", async ({ page }) => {
    // The tiles are OpenStreetMap's; the pins and tooltips are the page's own, so the test needs none.
    await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
    // Without smooth scrolling, the page has stopped moving under the pointer before it hovers a pin.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#stay");
    const map = page.locator("#hotel-map");
    await expect(map).toBeVisible();
    await expect(map.locator(".map-pin")).toHaveCount(HOTELS.length + 1);
    await expect(map.locator(".leaflet-tooltip")).toHaveText(/Mila/);

    await map.locator(".map-pin-walk").first().hover();
    await expect(map.locator(".leaflet-tooltip").last()).toHaveText(
      /1\. Hotel Laurence.*0\.4 km from Mila · ~CA\$100–250 per night/,
    );
    await expect(page.locator('[data-hotel="laurence"]')).toHaveClass(/is-highlighted/);

    await page.locator('[data-hotel="westin"]').hover();
    await expect(map.locator(".leaflet-tooltip").last()).toHaveText(/7\. Le Westin Montréal/);
    await expect(page.locator('[data-hotel="laurence"]')).not.toHaveClass(/is-highlighted/);
  });

  test("switches hotel rates between Canadian and US dollars, and remembers the choice", async ({ page }) => {
    await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#stay");
    const price = page.locator('[data-hotel="laurence"] [data-stat="price"]');
    await expect(price).toHaveText(/^~CA\$/);
    await page.locator('#currency-toggle [data-currency="USD"]').click();
    await expect(price).toHaveText("~US$70–175");
    await expect(page.locator("[data-currency-note]")).toContainText("US$1 = CA$");

    await page.locator("#hotel-map .map-pin-walk").first().hover();
    await expect(page.locator("#hotel-map .leaflet-tooltip").last()).toContainText("~US$70–175 per night");

    await page.reload();
    await expect(price).toHaveText("~US$70–175");
  });

  test("switches hotel distances between kilometers and miles, and remembers the choice", async ({ page }) => {
    await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#stay");
    const distance = page.locator('[data-hotel="laurence"] [data-stat="distance"]');
    await expect(distance).toHaveText(/^\d+\.\d km$/);
    await page.locator('#distance-toggle [data-distance="mi"]').click();
    await expect(distance).toHaveText(/^\d+\.\d mi$/);

    await page.locator("#hotel-map .map-pin-walk").first().hover();
    await expect(page.locator("#hotel-map .leaflet-tooltip").last()).toContainText(/\d mi from Mila/);

    await page.reload();
    await expect(distance).toHaveText(/ mi$/);
  });

  test("opens a shared link in its units, and keeps the address in step with the toggles", async ({ page }) => {
    await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());
    await page.goto("/?distance=mi&currency=USD#stay");
    await expect(page.locator('[data-hotel="laurence"] [data-stat="price"]')).toHaveText("~US$70–175");
    await expect(page.locator('[data-hotel="laurence"] [data-stat="distance"]')).toHaveText(/ mi$/);
    await page.locator('#currency-toggle [data-currency="CAD"]').click();
    await expect(page).toHaveURL(/\/\?distance=mi#stay$/);
    await page.locator('#distance-toggle [data-distance="km"]').click();
    await expect(page).toHaveURL(/\/#stay$/);
  });

  test("downloads the schedule as a calendar file", async ({ page }) => {
    await page.goto("/#schedule");
    const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#schedule-calendar").click()]);
    expect(download.suggestedFilename()).toBe("pre-cosyne-brainhack-2027.ics");
    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(chunk as Buffer);
    const calendar = Buffer.concat(chunks).toString("utf-8");
    expect(calendar.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(calendar).toContain("DTSTART;TZID=America/Toronto:20270309T083000");
    const events = calendar.split("BEGIN:VEVENT").length - 1;
    const sessions = await page.locator("#schedule .day[data-date] tbody td:not(:first-child)").count();
    expect(events).toBe(sessions);
  });

  test("prints the schedule alone from its print button", async ({ page }) => {
    await page.goto("/#schedule");
    // The dialog itself is the browser's; what the button controls is what the print stylesheet keeps.
    await page.evaluate(() => {
      window.print = () => undefined;
    });
    await page.locator("#schedule-print").click();
    await expect(page.locator("html")).toHaveClass(/print-schedule/);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#schedule table").first()).toBeVisible();
    await expect(page.locator(".hero h1")).toBeVisible();
    for (const hidden of ["#about", "#venue", "#stay", ".page-nav", ".site-footer", "#schedule-actions"]) {
      await expect(page.locator(hidden).first()).toBeHidden();
    }

    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(page.locator("html")).not.toHaveClass(/print-schedule/);
    await expect(page.locator("#about")).toBeVisible();
  });

  for (const { path, title } of [
    { path: "faq/", title: "Frequently asked questions" },
    { path: "code-of-conduct/", title: "Code of conduct" },
  ]) {
    test(`links to the ${path} page, which links back home`, async ({ page }) => {
      await page.goto("/");
      await page.locator(`.page-nav a[href="${path}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${path}$`));
      await expect(page.locator("h1")).toHaveText(title);
      await expect(page.locator(`.page-nav a[aria-current="page"]`)).toHaveAttribute("href", `../${path}`);
      await expect(page.locator(".hero-photo")).toHaveJSProperty("complete", true);

      await page.locator('.page-nav a[href="../#schedule"]').click();
      await expect(page).toHaveURL(/\/#schedule$/);
      await expect(page.locator("#schedule")).toBeVisible();
    });
  }

  test("points Past events at the organization's site, from every page", async ({ page }) => {
    for (const path of ["/", "/faq/", "/code-of-conduct/"]) {
      await page.goto(path);
      await expect(page.locator(".page-nav a", { hasText: "Past events" })).toHaveAttribute(
        "href",
        "https://pre-cosyne-brainhack.github.io/",
      );
    }
  });

  test("keeps a stored theme across pages", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.locator("#theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.goto("/code-of-conduct/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  // Chromatic's archive keeps each rule's CSSOM text, not the stylesheet: a declaration that text writes out
  // empty (the longhands of a shorthand set from a var() beside one of its longhands) loses its value there.
  test("writes every style rule out whole, as Chromatic's archive reads it", async ({ page }) => {
    await page.goto("/?test&static_maps");
    await expect(page.locator("#hotel-map .map-pin")).toHaveCount(HOTELS.length + 1);
    const emptied = await page.evaluate(() => {
      const found: string[] = [];
      const walk = (rules: CSSRuleList): void => {
        for (const rule of rules) {
          if (rule instanceof CSSGroupingRule) walk(rule.cssRules);
          // A property, not a custom one: Lightning CSS leaves custom properties empty on purpose.
          else if (rule instanceof CSSStyleRule && /(^|;)\s*[a-z][a-z-]*:\s*;/.test(rule.style.cssText)) {
            found.push(rule.selectorText);
          }
        }
      };
      for (const sheet of document.styleSheets) walk(sheet.cssRules);
      return found;
    });
    expect(emptied).toEqual([]);
  });

  test("keeps the navigation in view and lands sections below it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await page.locator('.page-nav a[href="#venue"]').click();
    await expect(page).toHaveURL(/#venue$/);
    await expect(async () => {
      const nav = await page.locator(".page-nav").boundingBox();
      const heading = await page.locator("#venue-title").boundingBox();
      expect(nav?.y).toBe(0);
      expect(heading && nav ? heading.y >= nav.y + nav.height : false).toBe(true);
    }).toPass();
  });

  test("shows applications as open, linking to the form", async ({ page }) => {
    await page.goto("/");
    const cta = page.locator("#apply-cta");
    await expect(cta).toHaveText("Apply now");
    await expect(cta).toHaveAttribute(
      "href",
      "https://docs.google.com/forms/d/e/1FAIpQLSdP4zEL8aSW6fsesEl6ppULgQ_p0eRcb80yjy1MruHx60aSMg/viewform?usp=dialog",
    );
    await expect(cta).not.toHaveAttribute("aria-disabled");
  });

  test("previews the open state from the ?test&applications_open injection", async ({ page }) => {
    await page.goto("/?test&applications_open");
    await expect(page.locator("#apply-cta")).toHaveText("Apply now");
    await expect(page.locator("#apply-cta")).toHaveAttribute("href", /test-injection/);
    await expect(page.locator("#apply-status")).toContainText("open");
  });

  test("boots for real when ?test names nothing to fake", async ({ page }) => {
    await page.goto("/?test");
    await expect(page.locator("#apply-cta")).toHaveAttribute(
      "href",
      "https://docs.google.com/forms/d/e/1FAIpQLSdP4zEL8aSW6fsesEl6ppULgQ_p0eRcb80yjy1MruHx60aSMg/viewform?usp=dialog",
    );
  });

  for (const width of [1280, 390]) {
    test(`draws a long session taller than a short one at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/#schedule");
      const day2 = page.locator('.day[data-date="2027-03-10"] tbody tr');
      const height = async (time: string): Promise<number> =>
        (await day2.filter({ hasText: time }).locator("td").last().boundingBox())?.height ?? 0;
      const standUp = await height("09:00–09:15");
      const hacking = await height("10:00–12:30");
      expect(hacking).toBeGreaterThan(2 * standUp);
    });
  }

  test("labels an optional session on a phone, where the column headings are hidden", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#schedule");
    const optional = page.locator("td.optional").first();
    await expect(optional).toBeVisible();
    const label = await optional.evaluate((cell) => getComputedStyle(cell, "::before").content);
    expect(label).toBe('"Optional · TorchBrain"');
  });

  for (const path of ["/", "/faq/", "/code-of-conduct/"]) {
    test(`shows the co-hosts' logos in the footer of ${path}`, async ({ page }) => {
      await page.goto(path);
      for (const href of ["https://centerforopenneuroscience.org", "https://github.com/neuro-galaxy/torch_brain"]) {
        const logo = page.locator(`.cohosts a[href="${href}"] img`);
        await expect(logo).toBeVisible();
        await expect(logo).toHaveJSProperty("complete", true);
        expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      }
    });

    for (const viewport of VIEWPORTS) {
      test(`fits ${path} without sideways scrolling at ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(path);
        // The hotel map's tiles, and the SVG its metro lines are drawn on, reach past its edges, where
        // the map clips them, but the shared check measures every element whether clipped or not; it
        // still checks that the page itself never scrolls sideways.
        await page.addStyleTag({ content: ".leaflet-tile-pane, .leaflet-overlay-pane { display: none; }" });
        await expectNoHorizontalOverflow(page);
      });
    }
  }

  test("flips the theme from the header toggle and keeps it across a reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    expect(await page.locator("html").getAttribute("data-theme")).toBe(null);
    await page.locator("#theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("applies a stored theme before first paint", async ({ page }) => {
    await seedTheme(page, "dark", { storageKey: THEME_KEY });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
