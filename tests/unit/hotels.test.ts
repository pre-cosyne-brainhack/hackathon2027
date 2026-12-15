// @vitest-environment jsdom
// The hotel cards and the summary in index.html are static markup, so a page without JS still lists
// them; the map is drawn from src/lib/hotels.ts. These tests keep the two in step.
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import { beforeAll, describe, expect, it } from "vitest";
import { HOTELS, HOTEL_GROUPS, formatPrice, hotelDistance, summarizeHotels } from "../../src/lib/hotels";

let page: Document;

beforeAll(() => {
  page = new DOMParser().parseFromString(readIndexHtml(), "text/html");
});

const text = (root: ParentNode, selector: string): string => root.querySelector(selector)?.textContent?.trim() ?? "";

describe("the hotel cards in index.html", () => {
  it("list the same hotels as the map, in the same order", () => {
    const ids = Array.from(page.querySelectorAll<HTMLElement>("[data-hotel]"), (card) => card.dataset.hotel);
    expect(ids).toEqual(HOTELS.map((hotel) => hotel.id));
  });

  it.each(HOTELS.map((hotel, index) => [hotel.name, hotel, index] as const))(
    "show %s's number, name, area, address, distance and price as the data has them",
    (_name, hotel, index) => {
      const card = page.querySelector(`[data-hotel="${hotel.id}"]`);
      expect(card).not.toBe(null);
      const root = card as Element;
      expect(text(root, ".hotel-pin")).toBe(String(index + 1));
      expect(text(root, "h4")).toBe(hotel.name);
      expect((root as HTMLElement).dataset.group).toBe(hotel.group);
      expect(root.closest<HTMLElement>(".hotel-group")?.dataset.group).toBe(hotel.group);
      expect(text(root, ".hotel-area")).toBe(hotel.area);
      expect(text(root, ".hotel-address")).toBe(hotel.address);
      expect(text(root, '[data-stat="distance"]')).toBe(hotelDistance(hotel));
      expect(text(root, '[data-stat="price"]')).toBe(formatPrice(hotel.price));
    },
  );

  it("come group by group, in the groups' order", () => {
    const groups = HOTELS.map((hotel) => hotel.group);
    expect(groups).toEqual([...groups].sort((a, b) => HOTEL_GROUPS.indexOf(a) - HOTEL_GROUPS.indexOf(b)));
    const sections = Array.from(page.querySelectorAll<HTMLElement>(".hotel-group"), (group) => group.dataset.group);
    expect(sections).toEqual([...HOTEL_GROUPS]);
  });

  it.each(HOTEL_GROUPS.map((group) => [group]))("list the %s group from nearest to farthest", (group) => {
    const distances = HOTELS.filter((hotel) => hotel.group === group).map((hotel) =>
      Number.parseFloat(hotelDistance(hotel)),
    );
    expect(distances.length).toBeGreaterThan(0);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });

  it("number continuously across the groups' lists", () => {
    const starts = Array.from(page.querySelectorAll<HTMLOListElement>("ol.hotels"), (list) => list.start);
    const sizes = Array.from(page.querySelectorAll("ol.hotels"), (list) => list.children.length);
    expect(starts).toEqual(sizes.map((_, index) => 1 + sizes.slice(0, index).reduce((a, b) => a + b, 0)));
  });
});

describe("the summary above the map", () => {
  it("agrees with the hotels it summarizes", () => {
    const summary = summarizeHotels(HOTELS);
    expect(text(page, '[data-summary="count"]')).toBe(String(summary.count));
    expect(text(page, '[data-summary="distance"]')).toBe(summary.distance);
    expect(text(page, '[data-summary="price"]')).toBe(summary.price);
  });
});

describe("formatPrice", () => {
  it("prints a range in Canadian dollars by default", () => {
    expect(formatPrice({ min: 130, max: 290 })).toBe("~CA$130–290");
  });

  it("converts a range to US dollars, to the nearest 5", () => {
    expect(formatPrice({ min: 130, max: 290 }, "USD")).toBe("~US$90–200");
  });
});

describe("summarizeHotels", () => {
  it("states the rate range in the currency asked for", () => {
    expect(summarizeHotels(HOTELS, "USD").price).toMatch(/^~US\$\d+–\d+$/);
    expect(summarizeHotels(HOTELS, "USD").count).toBe(summarizeHotels(HOTELS).count);
  });
});
