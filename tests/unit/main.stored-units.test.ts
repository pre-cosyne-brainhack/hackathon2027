// @vitest-environment jsdom
// Boots main.ts for a returning visitor who chose US dollars and miles last time.
import { beforeAll, describe, expect, it } from "vitest";
import { HOTELS, formatPrice, hotelDistance } from "../../src/lib/hotels";
import { CURRENCY_KEY, DISTANCE_KEY } from "../../src/lib/settings";
import { bootMain, el } from "./helpers/mainHarness";

beforeAll(async () => {
  await bootMain({ localStorage: { [CURRENCY_KEY]: "USD", [DISTANCE_KEY]: "mi" } });
});

describe("main.ts boot with US dollars and miles stored", () => {
  it("shows every rate and distance in them from the start", () => {
    const [hotel] = HOTELS;
    const card = el("stay").querySelector(`[data-hotel="${hotel.id}"]`);
    expect(card?.querySelector('[data-stat="price"]')?.textContent).toBe(formatPrice(hotel.price, "USD"));
    expect(card?.querySelector('[data-stat="distance"]')?.textContent).toBe(hotelDistance(hotel, "mi"));
    expect(el("currency-toggle").querySelector('[data-currency="USD"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(el("distance-toggle").querySelector('[data-distance="mi"]')?.getAttribute("aria-pressed")).toBe("true");
    const label = el("hotel-map").querySelectorAll(".map-pin")[1].getAttribute("aria-label");
    expect(label).toContain(`${hotelDistance(hotel, "mi")} from Mila`);
    expect(label).toContain("~US$");
  });

  it("names them in the address, so a link copied from it shows them too", () => {
    expect(window.location.search).toBe("?distance=mi&currency=USD");
  });
});
