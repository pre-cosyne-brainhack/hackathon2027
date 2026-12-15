// @vitest-environment jsdom
// Boots main.ts for a returning visitor who chose US dollars last time.
import { beforeAll, describe, expect, it } from "vitest";
import { HOTELS, formatPrice } from "../../src/lib/hotels";
import { CURRENCY_KEY } from "../../src/lib/settings";
import { bootMain, el } from "./helpers/mainHarness";

beforeAll(async () => {
  await bootMain({ localStorage: { [CURRENCY_KEY]: "USD" } });
});

describe("main.ts boot with US dollars stored", () => {
  it("shows every rate in US dollars from the start", () => {
    const [hotel] = HOTELS;
    expect(el("stay").querySelector(`[data-hotel="${hotel.id}"] [data-stat="price"]`)?.textContent).toBe(
      formatPrice(hotel.price, "USD"),
    );
    expect(el("currency-toggle").querySelector('[data-currency="USD"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(el("hotel-map").querySelectorAll(".map-pin")[1].getAttribute("aria-label")).toContain("~US$");
  });
});
