// The two metro lines the hotel map draws: the blue line, which stops at De Castelnau near Mila, and
// the orange line, which serves downtown and meets the blue line at Jean-Talon. Each is its stations
// in order, end to end, from the STM's GTFS feed (feed_version 20261111085000_27J, valid to March 21,
// 2027: the stations of shapes 5_1763 and 2_237, at their parent stations' coordinates), so the map
// joins them in straight lines rather than tracing the tunnels.
import type { LatLon } from "./geo";

export type MetroLineId = "blue" | "orange";

export interface MetroStation extends LatLon {
  name: string;
}

export interface MetroLine {
  id: MetroLineId;
  name: string;
  stations: readonly MetroStation[];
}

export const METRO_LINES: readonly MetroLine[] = [
  {
    id: "blue",
    name: "Blue line",
    stations: [
      { name: "Snowdon", lat: 45.48524, lon: -73.62781 },
      { name: "Côte-des-Neiges", lat: 45.49681, lon: -73.62339 },
      { name: "Université-de-Montréal", lat: 45.50367, lon: -73.61848 },
      { name: "Édouard-Montpetit", lat: 45.51022, lon: -73.61234 },
      { name: "Outremont", lat: 45.52036, lon: -73.61501 },
      { name: "Acadie", lat: 45.52347, lon: -73.62321 },
      { name: "Parc", lat: 45.5302, lon: -73.62458 },
      { name: "De Castelnau", lat: 45.53548, lon: -73.61987 },
      { name: "Jean-Talon", lat: 45.53907, lon: -73.61381 },
      { name: "Fabre", lat: 45.54792, lon: -73.60706 },
      { name: "D'Iberville", lat: 45.55361, lon: -73.60204 },
      { name: "Saint-Michel", lat: 45.55971, lon: -73.60017 },
    ],
  },
  {
    id: "orange",
    name: "Orange line",
    stations: [
      { name: "Côte-Vertu", lat: 45.51424, lon: -73.68277 },
      { name: "Du Collège", lat: 45.50836, lon: -73.67328 },
      { name: "De la Savane", lat: 45.50033, lon: -73.66154 },
      { name: "Namur", lat: 45.49464, lon: -73.65275 },
      { name: "Plamondon", lat: 45.49461, lon: -73.63817 },
      { name: "Côte-Sainte-Catherine", lat: 45.49236, lon: -73.63315 },
      { name: "Snowdon", lat: 45.48524, lon: -73.62781 },
      { name: "Villa-Maria", lat: 45.47956, lon: -73.61979 },
      { name: "Vendôme", lat: 45.47386, lon: -73.60386 },
      { name: "Place-Saint-Henri", lat: 45.47736, lon: -73.58642 },
      { name: "Lionel-Groulx", lat: 45.48282, lon: -73.57972 },
      { name: "Georges-Vanier", lat: 45.48896, lon: -73.57644 },
      { name: "Lucien-L'Allier", lat: 45.49481, lon: -73.57121 },
      { name: "Bonaventure", lat: 45.49805, lon: -73.56713 },
      { name: "Square-Victoria–OACI", lat: 45.50187, lon: -73.56319 },
      { name: "Place-d'Armes", lat: 45.50628, lon: -73.55951 },
      { name: "Champ-de-Mars", lat: 45.51003, lon: -73.55646 },
      { name: "Berri-UQAM", lat: 45.51485, lon: -73.56011 },
      { name: "Sherbrooke", lat: 45.51841, lon: -73.56826 },
      { name: "Mont-Royal", lat: 45.52472, lon: -73.58223 },
      { name: "Laurier", lat: 45.52739, lon: -73.58686 },
      { name: "Rosemont", lat: 45.53102, lon: -73.59849 },
      { name: "Beaubien", lat: 45.53524, lon: -73.6044 },
      { name: "Jean-Talon", lat: 45.53907, lon: -73.61381 },
      { name: "Jarry", lat: 45.54344, lon: -73.62867 },
      { name: "Crémazie", lat: 45.54597, lon: -73.63887 },
      { name: "Sauvé", lat: 45.55082, lon: -73.65593 },
      { name: "Henri-Bourassa", lat: 45.55522, lon: -73.6682 },
      { name: "Cartier", lat: 45.5604, lon: -73.68172 },
      { name: "De la Concorde", lat: 45.56054, lon: -73.70934 },
      { name: "Montmorency", lat: 45.55843, lon: -73.72242 },
    ],
  },
];
