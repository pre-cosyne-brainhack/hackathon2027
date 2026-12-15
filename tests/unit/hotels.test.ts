// @vitest-environment jsdom
// The hotel cards and the summary in index.html are static markup, so a page without JS still lists
// them; the map is drawn from src/lib/hotels.ts. These tests keep the two in step.
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import { beforeAll, describe, expect, it } from "vitest";
import { HOTELS, formatPrice, hotelDistance, summarizeHotels } from "../../src/lib/hotels";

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
      expect(text(root, "h3")).toBe(hotel.name);
      expect(text(root, ".hotel-area")).toBe(hotel.area);
      expect(text(root, ".hotel-address")).toBe(hotel.address);
      expect(text(root, '[data-stat="distance"]')).toBe(hotelDistance(hotel));
      expect(text(root, '[data-stat="price"]')).toBe(formatPrice(hotel.price));
    },
  );

  it("are ordered from nearest to farthest", () => {
    const distances = HOTELS.map((hotel) => Number.parseFloat(hotelDistance(hotel)));
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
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
  it("prints a range in Canadian dollars", () => {
    expect(formatPrice({ min: 130, max: 290 })).toBe("~CA$130–290");
  });
});
