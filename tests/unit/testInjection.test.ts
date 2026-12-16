import { describe, expect, it } from "vitest";
import { MOCK_APPLICATION_URL, readTestInjection } from "../../src/lib/testInjection";

describe("readTestInjection", () => {
  it.each(["", "?applications_open", "?static_maps", "?foo=bar"])("returns null without ?test (%j)", (search) => {
    expect(readTestInjection(search)).toBe(null);
  });

  it("is a no-op for ?test alone", () => {
    expect(readTestInjection("?test")).toEqual({ applicationsOpen: false, staticMaps: false });
  });

  it.each([
    ["?test&applications_open", { applicationsOpen: true, staticMaps: false }],
    ["?test&static_maps", { applicationsOpen: false, staticMaps: true }],
    ["?test&static_maps&applications_open", { applicationsOpen: true, staticMaps: true }],
  ])("reads %s", (search, expected) => {
    expect(readTestInjection(search)).toEqual(expected);
  });

  it("names the mock form so it cannot be mistaken for the real one", () => {
    expect(MOCK_APPLICATION_URL).toContain("test-injection");
  });
});
