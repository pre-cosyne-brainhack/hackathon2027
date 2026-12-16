// @vitest-environment jsdom
// Boots main.ts under `?test&applications_open`, the preview of the page once applications open.
import { beforeAll, describe, expect, it } from "vitest";
import { MOCK_APPLICATION_URL } from "../../src/lib/testInjection";
import { bootMain, el } from "./helpers/mainHarness";

beforeAll(async () => {
  await bootMain("?test&applications_open");
});

describe("main.ts boot with ?test&applications_open", () => {
  it("points the call to action at the placeholder form", () => {
    expect(el("apply-cta").getAttribute("href")).toBe(MOCK_APPLICATION_URL);
    expect(el("apply-cta").hasAttribute("aria-disabled")).toBe(false);
    expect(el("apply-cta").textContent).toBe("Apply now");
  });
});
