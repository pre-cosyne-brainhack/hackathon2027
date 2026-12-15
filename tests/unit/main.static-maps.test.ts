// @vitest-environment jsdom
// Boots main.ts under `?test&static_maps`, the deterministic page the Chromatic snapshots capture.
import { beforeAll, describe, expect, it } from "vitest";
import { HOTELS } from "../../src/lib/hotels";
import { bootMain, el } from "./helpers/mainHarness";

beforeAll(async () => {
  await bootMain("?test&static_maps");
});

describe("main.ts boot with ?test&static_maps", () => {
  it("leaves the venue map's embed unloaded", () => {
    expect(el<HTMLIFrameElement>("venue-map").getAttribute("src")).toBe("about:blank");
  });

  it("draws the hotel map's pins without OpenStreetMap's tiles", () => {
    const map = el("hotel-map");
    expect(map.hidden).toBe(false);
    expect(map.querySelectorAll(".map-pin")).toHaveLength(HOTELS.length + 1);
    expect(map.querySelectorAll(".leaflet-tile-pane .leaflet-layer")).toHaveLength(0);
  });
});
