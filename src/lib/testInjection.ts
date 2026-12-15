// Live smoketest URL params (`?test&...`), the scheme the BBQS companion apps share (see
// docs/development.md): a link pasted into the deployed page's address bar drives it into a specific,
// real state, so a person can eyeball it before it happens for real and Playwright can reach it.
//
// This module only parses the query string into a plan; main.ts substitutes the fake at the point
// the real value would otherwise be read, so the state is drawn by the same code a real one is.
// `?test` alone is a no-op. Nothing here writes to localStorage.

/** What one `?test&...` URL asks the page to fake. */
export interface TestInjection {
  /** Shows the page as it will look once applications open, pointed at a placeholder form. */
  applicationsOpen: boolean;
  /** Draws both maps without OpenStreetMap's content (the hotel map's tiles, the venue map's embed),
   * which changes on its own, so a snapshot of the page comes out the same on every run. */
  staticMaps: boolean;
}

/** Reads `?test&...` out of a query string, or null when the page was not asked to fake anything. */
export function readTestInjection(search: string): TestInjection | null {
  const params = new URLSearchParams(search);
  if (!params.has("test")) return null;
  return {
    applicationsOpen: params.has("applications_open"),
    staticMaps: params.has("static_maps"),
  };
}

/** Named so a screenshot of the mock is recognizable as one rather than mistaken for the real form. */
export const MOCK_APPLICATION_URL = "https://example.org/test-injection-application-form";
