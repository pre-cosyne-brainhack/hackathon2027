// The metro lines the hotel map draws, checked against what the page says about getting around:
// Mila is a short walk from De Castelnau and Beaubien, the lines meet at Jean-Talon, and each hotel grouped by a
// line is near one of its stations.
import { describe, expect, it } from "vitest";
import { distanceKm } from "../../src/lib/geo";
import { HOTELS, VENUE } from "../../src/lib/hotels";
import { METRO_LINES, type MetroLineId, type MetroStation } from "../../src/lib/metro";

const line = (id: MetroLineId): readonly MetroStation[] =>
  METRO_LINES.find((candidate) => candidate.id === id)?.stations ?? [];

const station = (id: MetroLineId, name: string): MetroStation | undefined =>
  line(id).find((candidate) => candidate.name === name);

const nearestKm = (id: MetroLineId, point: { lat: number; lon: number }): number =>
  Math.min(...line(id).map((stop) => distanceKm(stop, point)));

describe("METRO_LINES", () => {
  it.each([
    ["blue", 12, "Snowdon", "Saint-Michel"],
    ["orange", 31, "Côte-Vertu", "Montmorency"],
  ] as const)("runs the %s line's %d stations end to end, from %s to %s", (id, count, first, last) => {
    const stations = line(id);
    expect(stations).toHaveLength(count);
    expect(stations[0].name).toBe(first);
    expect(stations.at(-1)?.name).toBe(last);
    expect(new Set(stations.map((stop) => stop.name)).size).toBe(count);
  });

  it.each([
    ["De Castelnau", "blue", 1],
    ["Beaubien", "orange", 1.25],
  ] as const)("puts Mila a short walk from %s, on the %s line", (name, id, maxKm) => {
    const stop = station(id, name);
    expect(stop).toBeDefined();
    expect(distanceKm(VENUE, stop as MetroStation)).toBeLessThan(maxKm);
  });

  it.each(["Jean-Talon", "Snowdon"])("meets the two lines at %s, at one place", (name) => {
    expect(station("blue", name)).toEqual(station("orange", name));
    expect(station("blue", name)).toBeDefined();
  });

  it.each([
    ["blue-line", "blue"],
    ["downtown", "orange"],
  ] as const)("has a station within a kilometer of every %s hotel, on the %s line", (group, id) => {
    const hotels = HOTELS.filter((hotel) => hotel.group === group);
    expect(hotels.length).toBeGreaterThan(0);
    for (const hotel of hotels) expect(nearestKm(id, hotel), hotel.name).toBeLessThan(1);
  });
});
