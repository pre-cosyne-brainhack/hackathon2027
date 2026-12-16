// The unit toggles' choice in the page's address (`?distance=mi&currency=USD`), so a link copied
// from the address bar opens in the units it was copied in. The page's own units, kilometers and
// Canadian dollars, stay out of it, so a plain link means them.
import { CURRENCIES, type Currency } from "./currency";
import { DISTANCE_UNITS, type DistanceUnit } from "./geo";
import { DEFAULT_UNITS, type Units } from "./hotels";

export const DISTANCE_PARAM = "distance";
export const CURRENCY_PARAM = "currency";

/** The units a link names, each null when the link names none (or one the page does not offer). */
export interface LinkedUnits {
  distance: DistanceUnit | null;
  currency: Currency | null;
}

const pick = <T extends string>(values: readonly T[], value: string | null): T | null =>
  values.find((candidate) => candidate === value) ?? null;

/** Reads the units out of a query string. */
export function readUnitParams(search: string): LinkedUnits {
  const params = new URLSearchParams(search);
  return {
    distance: pick(DISTANCE_UNITS, params.get(DISTANCE_PARAM)),
    currency: pick(CURRENCIES, params.get(CURRENCY_PARAM)),
  };
}

/**
 * `search` naming `units`: each unit's param set, or dropped when it is the page's own, and every
 * other param kept as written (`?test&static_maps` stays valueless).
 */
export function writeUnitParams(search: string, { distance, currency }: Units): string {
  const ours = new Set([DISTANCE_PARAM, CURRENCY_PARAM]);
  const parts = search
    .replace(/^\?/, "")
    .split("&")
    .filter((part) => part !== "" && !ours.has(part.split("=", 1)[0]));
  if (distance !== DEFAULT_UNITS.distance) parts.push(`${DISTANCE_PARAM}=${distance}`);
  if (currency !== DEFAULT_UNITS.currency) parts.push(`${CURRENCY_PARAM}=${currency}`);
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}
