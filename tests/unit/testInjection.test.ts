import { describe, expect, it } from "vitest";
import { MOCK_APPLICATION_URL, readTestInjection } from "../../src/lib/testInjection";

describe("readTestInjection", () => {
  it.each(["", "?applications_open", "?foo=bar"])("returns null without ?test (%j)", (search) => {
    expect(readTestInjection(search)).toBe(null);
  });

  it("is a no-op for ?test alone", () => {
    expect(readTestInjection("?test")).toEqual({ applicationsOpen: false });
  });

  it("reads ?test&applications_open", () => {
    expect(readTestInjection("?test&applications_open")).toEqual({ applicationsOpen: true });
  });

  it("names the mock form so it cannot be mistaken for the real one", () => {
    expect(MOCK_APPLICATION_URL).toContain("test-injection");
  });
});
