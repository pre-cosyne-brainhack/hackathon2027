import { describe, expect, it } from "vitest";
import { DEFAULT_UNITS } from "../../src/lib/hotels";
import { readUnitParams, writeUnitParams } from "../../src/lib/unitLinks";

describe("readUnitParams", () => {
  it.each([
    ["", { distance: null, currency: null }],
    ["?distance=mi", { distance: "mi", currency: null }],
    ["?currency=USD", { distance: null, currency: "USD" }],
    ["?currency=CAD&distance=km", { distance: "km", currency: "CAD" }],
    ["?test&static_maps&distance=mi&currency=USD", { distance: "mi", currency: "USD" }],
    ["?distance=miles&currency=EUR", { distance: null, currency: null }],
    ["?distance&currency=usd", { distance: null, currency: null }],
  ])("reads %j", (search, expected) => {
    expect(readUnitParams(search)).toEqual(expected);
  });
});

describe("writeUnitParams", () => {
  it.each([
    ["", DEFAULT_UNITS, ""],
    ["", { distance: "mi", currency: "USD" }, "?distance=mi&currency=USD"],
    ["", { distance: "km", currency: "USD" }, "?currency=USD"],
    ["?distance=mi&currency=USD", DEFAULT_UNITS, ""],
    ["?currency=USD", { distance: "mi", currency: "CAD" }, "?distance=mi"],
    ["?test&static_maps", DEFAULT_UNITS, "?test&static_maps"],
    ["?test&static_maps", { distance: "km", currency: "USD" }, "?test&static_maps&currency=USD"],
    ["?currency=USD&test&distance=mi", { distance: "mi", currency: "CAD" }, "?test&distance=mi"],
    ["?&&distance=km&distance=mi", DEFAULT_UNITS, ""],
  ] as const)("rewrites %j for %o as %j", (search, units, expected) => {
    expect(writeUnitParams(search, units)).toBe(expected);
  });

  it.each(["", "?distance=mi", "?currency=USD", "?distance=mi&currency=USD", "?test&static_maps&currency=USD"])(
    "writes what it reads back unchanged (%j)",
    (search) => {
      const linked = readUnitParams(search);
      const units = { distance: linked.distance ?? "km", currency: linked.currency ?? "CAD" } as const;
      expect(writeUnitParams(search, units)).toBe(search);
    },
  );
});
