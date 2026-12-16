// The "Where to stay" map: Mila and the suggested hotels as numbered pins on OpenStreetMap tiles,
// over the blue and orange metro lines that connect them. Hovering (or focusing, or tapping) a pin
// reveals the hotel's distance and nightly rate, and the pin and its card highlight each other, so
// the map and the list below it read as one.
import L from "leaflet";
import { DEFAULT_UNITS, type Hotel, type Units, VENUE, formatPrice, hotelDistance } from "../lib/hotels";
import { METRO_LINES, type MetroLine } from "../lib/metro";

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const METRO_ATTRIBUTION =
  'Metro: <a href="https://www.stm.info/fr/a-propos/developpeurs">STM</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>';
const PIN_SIZE = 30;

/** The class a card carries while its pin is hovered. */
export const HIGHLIGHT_CLASS = "is-highlighted";

function pin(label: string, variant: string): L.DivIcon {
  const span = document.createElement("span");
  span.textContent = label;
  return L.divIcon({
    className: `map-pin ${variant}`,
    html: span,
    iconSize: [PIN_SIZE, PIN_SIZE],
    iconAnchor: [PIN_SIZE / 2, PIN_SIZE / 2],
    tooltipAnchor: [0, -PIN_SIZE / 2],
  });
}

function tooltip(title: string, ...lines: string[]): HTMLElement {
  const box = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = title;
  box.append(heading);
  for (const text of lines) {
    const line = document.createElement("span");
    line.textContent = text;
    box.append(line);
  }
  return box;
}

/**
 * Draws the metro lines as colored strokes, and each station once as a dot naming its lines on
 * hover. Vector layers sit in a pane below the markers, so the pins stay on top, and the lines are
 * left out of the fitted view: they run on past the hotels at both ends.
 */
function drawMetro(map: L.Map, lines: readonly MetroLine[]): void {
  map.attributionControl.addAttribution(METRO_ATTRIBUTION);
  const stations = new Map<string, { lat: number; lon: number; lines: string[] }>();
  for (const line of lines) {
    L.polyline(
      line.stations.map((station): L.LatLngTuple => [station.lat, station.lon]),
      { className: `metro-line metro-line-${line.id}`, interactive: false, weight: 5 },
    ).addTo(map);
    for (const { name, lat, lon } of line.stations) {
      const entry = stations.get(name) ?? { lat, lon, lines: [] };
      entry.lines.push(line.name);
      stations.set(name, entry);
    }
  }
  for (const [name, { lat, lon, lines: names }] of stations) {
    L.circleMarker([lat, lon], { className: "metro-station", radius: 4, weight: 2 })
      .bindTooltip(tooltip(name, names.join(" and ")), { direction: "top" })
      .addTo(map);
  }
}

/** Marks a pin for screen readers, which otherwise meet an unlabeled button. */
function label(marker: L.Marker, text: string): void {
  marker.getElement()?.setAttribute("aria-label", text);
}

export interface HotelMapOptions {
  /** Whether to load OpenStreetMap's tiles under the pins (default true). */
  tiles?: boolean;
}

export interface HotelMap {
  map: L.Map;
  /** Shows rates and distances in `units` from now on, in the tooltips and the pins' labels alike. */
  setUnits(units: Units): void;
}

/**
 * Draws the map into `container` (unhiding it) and ties each hotel's pin to its card, matched by
 * the card's `data-hotel` attribute. Hotels are numbered in the order given, as the cards are.
 * Rates and distances show in DEFAULT_UNITS until `setUnits` says otherwise.
 */
export function initHotelMap(
  container: HTMLElement,
  hotels: readonly Hotel[],
  cards: Iterable<HTMLElement>,
  { tiles = true }: HotelMapOptions = {},
): HotelMap {
  container.hidden = false;
  // SVG rather than a canvas, whatever Leaflet prefers: the metro lines take their colors from the
  // theme's CSS, which a canvas cannot read.
  const map = L.map(container, { scrollWheelZoom: false, renderer: new L.SVG() });
  // The view comes first: Leaflet creates a marker's element only once the map has one, and the
  // pins' labels are set on those elements.
  map.fitBounds(
    L.latLngBounds([[VENUE.lat, VENUE.lon], ...hotels.map((hotel): L.LatLngTuple => [hotel.lat, hotel.lon])]),
    { padding: [PIN_SIZE * 1.5, PIN_SIZE * 1.5] },
  );
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  if (tiles) L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);
  drawMetro(map, METRO_LINES);

  const venue = L.marker([VENUE.lat, VENUE.lon], { icon: pin("M", "map-pin-venue"), zIndexOffset: 1000 })
    // One word, on the venue's right: De Castelnau station is on its left, the nearest hotel just
    // above it, and the orange line a little further right.
    .bindTooltip(tooltip(VENUE.name), { permanent: true, direction: "right", offset: [PIN_SIZE / 2, PIN_SIZE / 2] })
    .addTo(map);
  label(venue, `${VENUE.name}, the venue`);

  const cardsById = new Map<string, HTMLElement>();
  for (const card of cards) {
    if (card.dataset.hotel) cardsById.set(card.dataset.hotel, card);
  }

  let units = DEFAULT_UNITS;
  const relabels: (() => void)[] = [];

  hotels.forEach((hotel, index) => {
    const number = String(index + 1);
    const distance = (): string => `${hotelDistance(hotel, units.distance)} from Mila`;
    const price = (): string => `${formatPrice(hotel.price, units.currency)} per night`;
    // The tooltip is drawn afresh each time it opens, so it shows the units of the moment.
    const marker = L.marker([hotel.lat, hotel.lon], { icon: pin(number, `map-pin-${hotel.group}`) })
      .bindTooltip(() => tooltip(`${number}. ${hotel.name}`, hotel.area, `${distance()} · ${price()}`), {
        direction: "top",
      })
      .addTo(map);
    const relabel = (): void => label(marker, `${number}. ${hotel.name}, ${distance()}, ${price()}`);
    relabel();
    relabels.push(relabel);
    marker.on("click", () => marker.openTooltip());

    const card = cardsById.get(hotel.id);
    if (!card) return;
    marker.on("tooltipopen", () => card.classList.add(HIGHLIGHT_CLASS));
    marker.on("tooltipclose", () => card.classList.remove(HIGHLIGHT_CLASS));
    card.addEventListener("mouseenter", () => marker.openTooltip());
    card.addEventListener("mouseleave", () => marker.closeTooltip());
    card.addEventListener("focusin", () => marker.openTooltip());
    card.addEventListener("focusout", () => marker.closeTooltip());
  });

  return {
    map,
    setUnits(next) {
      units = next;
      for (const relabel of relabels) relabel();
    },
  };
}
