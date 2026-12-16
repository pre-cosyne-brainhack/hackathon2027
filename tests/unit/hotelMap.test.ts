// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_UNITS, type Hotel, VENUE, hotelDistance } from "../../src/lib/hotels";
import L from "leaflet";
import { METRO_LINES } from "../../src/lib/metro";
import { HIGHLIGHT_CLASS, type HotelMapOptions, initHotelMap } from "../../src/ui/hotelMap";

const HOTELS: Hotel[] = [
  {
    id: "near",
    group: "walk",
    name: "Near Hotel",
    area: "Mile End",
    address: "1 Rue Test",
    lat: 45.523,
    lon: -73.6,
    price: { min: 100, max: 200 },
  },
  {
    id: "far",
    group: "downtown",
    name: "Far Hotel",
    area: "Downtown",
    address: "2 Rue Test",
    lat: 45.5,
    lon: -73.57,
    price: { min: 300, max: 400 },
  },
];

function build(cardIds: (string | undefined)[], options?: HotelMapOptions) {
  const container = document.createElement("div");
  container.hidden = true;
  const cards = cardIds.map((id) => {
    const card = document.createElement("li");
    if (id) card.dataset.hotel = id;
    document.body.append(card);
    return card;
  });
  document.body.append(container);
  const { map, setUnits } = initHotelMap(container, HOTELS, cards, options);
  return { container, cards, map, setUnits };
}

const tooltips = (): string[] =>
  Array.from(document.querySelectorAll(".leaflet-tooltip"), (tip) => tip.textContent ?? "");

afterEach(() => {
  document.body.replaceChildren();
});

describe("initHotelMap", () => {
  it("shows the map and pins the venue and each hotel, numbered in order", () => {
    const { container } = build(["near", "far"]);
    expect(container.hidden).toBe(false);
    const pins = Array.from(container.querySelectorAll(".map-pin"), (pin) => pin.textContent);
    expect(pins).toEqual(["M", "1", "2"]);
    const kinds = Array.from(container.querySelectorAll(".map-pin"), (pin) =>
      Array.from(pin.classList).find((name) => name.startsWith("map-pin-")),
    );
    expect(kinds).toEqual(["map-pin-venue", "map-pin-walk", "map-pin-downtown"]);
  });

  it("labels the venue permanently and every pin for screen readers", () => {
    const { container } = build(["near", "far"]);
    expect(tooltips()).toEqual([VENUE.name]);
    const labels = Array.from(container.querySelectorAll(".map-pin"), (pin) => pin.getAttribute("aria-label"));
    expect(labels[0]).toBe("Mila, the venue");
    expect(labels[1]).toMatch(/^1\. Near Hotel, \d+\.\d km from Mila, ~CA\$100–200 per night$/);
  });

  it("reveals a hotel's distance and price, and highlights its card, while its card is hovered", () => {
    const { cards } = build(["near", "far"]);
    cards[1].dispatchEvent(new MouseEvent("mouseenter"));
    expect(tooltips()).toContainEqual(
      expect.stringMatching(/^2\. Far HotelDowntown\d+\.\d km from Mila · ~CA\$300–400 per night$/),
    );
    expect(cards[1].classList.contains(HIGHLIGHT_CLASS)).toBe(true);
    expect(cards[0].classList.contains(HIGHLIGHT_CLASS)).toBe(false);

    cards[1].dispatchEvent(new MouseEvent("mouseleave"));
    expect(tooltips()).toHaveLength(1);
    expect(cards[1].classList.contains(HIGHLIGHT_CLASS)).toBe(false);
  });

  it("does the same when a card takes keyboard focus", () => {
    const { cards } = build(["near", "far"]);
    cards[0].dispatchEvent(new FocusEvent("focusin"));
    expect(cards[0].classList.contains(HIGHLIGHT_CLASS)).toBe(true);
    cards[0].dispatchEvent(new FocusEvent("focusout"));
    expect(cards[0].classList.contains(HIGHLIGHT_CLASS)).toBe(false);
  });

  it("draws the two metro lines under the pins, each station once, and credits the STM", () => {
    const { container, map } = build(["near", "far"]);
    expect(Array.from(container.querySelectorAll("path.metro-line"), (path) => path.getAttribute("class"))).toEqual([
      expect.stringContaining("metro-line-blue"),
      expect.stringContaining("metro-line-orange"),
    ]);
    const names = new Set(METRO_LINES.flatMap((line) => line.stations.map((station) => station.name)));
    expect(container.querySelectorAll("path.metro-station")).toHaveLength(names.size);
    // Leaflet stacks its marker pane over its overlay pane.
    expect(container.querySelectorAll(".leaflet-overlay-pane path.metro-line")).toHaveLength(2);
    expect(container.querySelectorAll(".leaflet-marker-pane .map-pin")).toHaveLength(3);
    expect(container.querySelector(".leaflet-control-attribution")?.textContent).toContain("Metro: STM, CC BY 4.0");

    const jeanTalon = METRO_LINES[0].stations.find((station) => station.name === "Jean-Talon");
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        const { lat, lng } = layer.getLatLng();
        if (lat === jeanTalon?.lat && lng === jeanTalon.lon) layer.openTooltip();
      }
    });
    expect(tooltips()).toContainEqual("Jean-TalonBlue line and Orange line");
  });

  it("opens a hotel's details when its pin is tapped", () => {
    const { container, cards } = build(["near", "far"]);
    container.querySelectorAll(".map-pin")[1].dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(tooltips()).toContainEqual(expect.stringContaining("1. Near Hotel"));
    expect(cards[0].classList.contains(HIGHLIGHT_CLASS)).toBe(true);
  });

  it.each([
    [undefined, 1],
    [{ tiles: true }, 1],
    [{ tiles: false }, 0],
  ])("with options %j, draws %d tile layer(s) under the pins", (options, expected) => {
    const { map } = build(["near", "far"], options);
    let layers = 0;
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) layers += 1;
    });
    expect(layers).toBe(expected);
  });

  it("shows rates in US dollars and distances in miles once told to, in tooltips and labels alike", () => {
    const { container, cards, setUnits } = build(["near", "far"]);
    const [near] = HOTELS;
    setUnits({ currency: "USD", distance: "mi" });
    expect(container.querySelectorAll(".map-pin")[1].getAttribute("aria-label")).toBe(
      `1. Near Hotel, ${hotelDistance(near, "mi")} from Mila, ~US$70–140 per night`,
    );
    cards[0].dispatchEvent(new MouseEvent("mouseenter"));
    expect(tooltips()).toContainEqual(expect.stringContaining(`${hotelDistance(near, "mi")} from Mila · ~US$70–140`));
    cards[0].dispatchEvent(new MouseEvent("mouseleave"));

    setUnits(DEFAULT_UNITS);
    cards[0].dispatchEvent(new MouseEvent("mouseenter"));
    expect(tooltips()).toContainEqual(expect.stringContaining(`${hotelDistance(near)} from Mila · ~CA$100–200`));
  });

  it("still pins a hotel whose card is missing, and ignores cards that name no hotel", () => {
    const { container } = build([undefined, "near"]);
    expect(container.querySelectorAll(".map-pin")).toHaveLength(3);
  });
});
