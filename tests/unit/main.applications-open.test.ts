// @vitest-environment jsdom
// Boots main.ts under `?test&applications_open`, the preview of the page once applications open.
import { beforeAll, describe, expect, it } from "vitest";
import { MOCK_APPLICATION_URL } from "../../src/lib/testInjection";
import { bootMain, el } from "./helpers/mainHarness";

beforeAll(async () => {
  await bootMain("?test&applications_open");
});

describe("main.ts boot with ?test&applications_open", () => {
  it.each(["hero-apply", "apply-cta"])("points %s at the placeholder form", (id) => {
    expect(el(id).getAttribute("href")).toBe(MOCK_APPLICATION_URL);
    expect(el(id).hasAttribute("aria-disabled")).toBe(false);
    expect(el(id).textContent).toBe("Apply now");
  });
});
