// @vitest-environment jsdom
// Boots main.ts from a shared link naming US dollars, for a returning visitor who chose miles last time.
import { beforeAll, describe, expect, it } from "vitest";
import { HOTELS, formatPrice, hotelDistance } from "../../src/lib/hotels";
import { CURRENCY_KEY, DISTANCE_KEY } from "../../src/lib/settings";
import { bootMain, el } from "./helpers/mainHarness";

beforeAll(async () => {
  await bootMain({ url: "?currency=USD#stay", localStorage: { [DISTANCE_KEY]: "mi" } });
});

const [hotel] = HOTELS;
const stat = (name: string): string | null | undefined =>
  el("stay").querySelector(`[data-hotel="${hotel.id}"] [data-stat="${name}"]`)?.textContent;

describe("main.ts boot from a link naming US dollars, with miles stored", () => {
  it("shows the linked currency and the stored distance unit, storing nothing new", () => {
    expect(stat("price")).toBe(formatPrice(hotel.price, "USD"));
    expect(stat("distance")).toBe(hotelDistance(hotel, "mi"));
    expect(el("currency-toggle").querySelector('[data-currency="USD"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(localStorage.getItem(CURRENCY_KEY)).toBe(null);
  });

  it("names both in the address, keeping its hash", () => {
    expect(window.location.search).toBe("?distance=mi&currency=USD");
    expect(window.location.hash).toBe("#stay");
  });

  it("drops each from the address as it is switched back to the page's own", () => {
    el("currency-toggle").querySelector<HTMLButtonElement>('[data-currency="CAD"]')?.click();
    expect(window.location.search).toBe("?distance=mi");
    expect(localStorage.getItem(CURRENCY_KEY)).toBe("CAD");
    el("distance-toggle").querySelector<HTMLButtonElement>('[data-distance="km"]')?.click();
    expect(window.location.search).toBe("");
    expect(window.location.hash).toBe("#stay");
  });
});
