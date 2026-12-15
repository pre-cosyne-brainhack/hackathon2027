import { describe, expect, it } from "vitest";
import { distanceKm, formatKm } from "../../src/lib/geo";

describe("distanceKm", () => {
  it("is zero from a point to itself", () => {
    expect(distanceKm({ lat: 45.5, lon: -73.6 }, { lat: 45.5, lon: -73.6 })).toBe(0);
  });

  it("measures one degree of latitude as about 111 km", () => {
    expect(distanceKm({ lat: 45, lon: -73 }, { lat: 46, lon: -73 })).toBeCloseTo(111.2, 1);
  });

  it("is the same in both directions", () => {
    const a = { lat: 45.52947, lon: -73.61467 };
    const b = { lat: 45.5006, lon: -73.5678 };
    expect(distanceKm(a, b)).toBeCloseTo(distanceKm(b, a), 10);
  });
});

describe("formatKm", () => {
  it.each([
    [3.26, "3.3 km"],
    [4, "4.0 km"],
    [0.04, "0.0 km"],
  ])("prints %d as %s", (km, expected) => {
    expect(formatKm(km)).toBe(expected);
  });
});
