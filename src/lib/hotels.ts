// The hotels the "Where to stay" section suggests, and the venue they are measured from. The cards
// in index.html are static markup that reads without JS; this module is what the map is drawn from,
// and tests/unit/hotels.test.ts checks the cards against it, so the two cannot drift apart.
import { distanceKm, formatKm, type LatLon } from "./geo";

/** A typical nightly rate, in Canadian dollars before taxes, as booking sites quoted it. */
export interface PriceRange {
  min: number;
  max: number;
}

export interface Hotel extends LatLon {
  /** Matches the card's `data-hotel` attribute in index.html. */
  id: string;
  name: string;
  area: string;
  address: string;
  price: PriceRange;
}

/** Mila, at 6666 Rue Saint-Urbain. */
export const VENUE: LatLon & { name: string } = { name: "Mila", lat: 45.52947, lon: -73.61467 };

export const HOTELS: readonly Hotel[] = [
  {
    id: "auberge-de-la-fontaine",
    name: "Auberge de La Fontaine",
    area: "Plateau Mont-Royal",
    address: "1301 Rue Rachel Est",
    lat: 45.52767,
    lon: -73.57264,
    price: { min: 130, max: 290 },
  },
  {
    id: "ithq",
    name: "Hôtel de l'ITHQ",
    area: "Plateau / Quartier latin",
    address: "3535 Rue Saint-Denis",
    lat: 45.51771,
    lon: -73.56876,
    price: { min: 135, max: 270 },
  },
  {
    id: "hotel10",
    name: "HOTEL10",
    area: "Boulevard Saint-Laurent",
    address: "10 Rue Sherbrooke Ouest",
    lat: 45.51225,
    lon: -73.56956,
    price: { min: 145, max: 300 },
  },
  {
    id: "queen-elizabeth",
    name: "Fairmont The Queen Elizabeth",
    area: "Downtown · COSYNE main meeting",
    address: "900 Boulevard René-Lévesque Ouest",
    lat: 45.5006,
    lon: -73.5678,
    price: { min: 290, max: 500 },
  },
  {
    id: "westin",
    name: "Le Westin Montréal",
    area: "Old Montréal · COSYNE workshops",
    address: "270 Rue Saint-Antoine Ouest",
    lat: 45.50369,
    lon: -73.55979,
    price: { min: 225, max: 560 },
  },
];

/** A hotel's straight-line distance from the venue, as the page prints it. */
export function hotelDistance(hotel: LatLon): string {
  return formatKm(distanceKm(VENUE, hotel));
}

/** A nightly price range as the page prints it ("~CA$130–290"). */
export function formatPrice({ min, max }: PriceRange): string {
  return `~CA$${min}–${max}`;
}

/** The summary above the map: how many hotels, how far, and what they cost. */
export interface HotelSummary {
  count: number;
  distance: string;
  price: string;
}

export function summarizeHotels(hotels: readonly Hotel[]): HotelSummary {
  const distances = hotels.map((hotel) => distanceKm(VENUE, hotel));
  return {
    count: hotels.length,
    distance: `${Math.min(...distances).toFixed(1)}–${formatKm(Math.max(...distances))}`,
    price: formatPrice({
      min: Math.min(...hotels.map((hotel) => hotel.price.min)),
      max: Math.max(...hotels.map((hotel) => hotel.price.max)),
    }),
  };
}
