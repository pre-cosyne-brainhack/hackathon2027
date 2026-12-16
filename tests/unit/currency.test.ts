import { describe, expect, it } from "vitest";
import { CAD_PER_USD, CURRENCIES, CURRENCY_SYMBOLS, fromCad } from "../../src/lib/currency";

describe("fromCad", () => {
  it("leaves Canadian dollars as they are", () => {
    expect(fromCad(137, "CAD")).toBe(137);
  });

  it.each([
    [144, 100],
    [130, 90],
    [560, 390],
  ])("converts CA$%d to about US$%d, to the nearest 5", (cad, usd) => {
    expect(fromCad(cad, "USD")).toBe(usd);
  });

  it("uses a plausible rate", () => {
    expect(CAD_PER_USD).toBeGreaterThan(1);
    expect(CAD_PER_USD).toBeLessThan(2);
  });
});

describe("the currencies", () => {
  it("each have a symbol", () => {
    expect(CURRENCIES.map((currency) => CURRENCY_SYMBOLS[currency])).toEqual(["CA$", "US$"]);
  });
});
