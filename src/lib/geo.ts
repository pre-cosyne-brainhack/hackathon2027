/** A point on the map, in decimal degrees. */
export interface LatLon {
  lat: number;
  lon: number;
}

const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/** The straight-line (great-circle) distance between two points, in kilometers. */
export function distanceKm(a: LatLon, b: LatLon): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** The units a distance can be shown in. */
export type DistanceUnit = "km" | "mi";

export const DISTANCE_UNITS = ["km", "mi"] as const satisfies readonly DistanceUnit[];

/** Kilometers in a mile, exactly. */
export const KM_PER_MILE = 1.609344;

/** A distance in kilometers as the page prints it, to one decimal in `unit` ("3.8 km", "2.4 mi"). */
export function formatDistance(km: number, unit: DistanceUnit = "km"): string {
  return `${(unit === "km" ? km : km / KM_PER_MILE).toFixed(1)} ${unit}`;
}
