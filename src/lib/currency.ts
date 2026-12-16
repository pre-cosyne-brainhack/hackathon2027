// The two currencies hotel rates can be shown in. Rates are kept in Canadian dollars, as booking
// sites quote them for Montréal; US dollars are converted at a fixed rate, dated on the page, rather
// than fetched live: the site makes no requests of its own, and the rates are approximate anyway.

export type Currency = "CAD" | "USD";

export const CURRENCIES = ["CAD", "USD"] as const satisfies readonly Currency[];

/** Canadian dollars per US dollar, mid-December 2026. Refresh it with the rates, and the date below. */
export const CAD_PER_USD = 1.44;

/** When CAD_PER_USD was read; the page says so beside converted prices. */
export const RATE_AS_OF = "December 2026";

export const CURRENCY_SYMBOLS: Record<Currency, string> = { CAD: "CA$", USD: "US$" };

/** An amount in Canadian dollars, in `currency`; a conversion is rounded to the nearest 5, since the
 * amounts are approximate to begin with. */
export function fromCad(cad: number, currency: Currency): number {
  return currency === "CAD" ? cad : Math.round(cad / CAD_PER_USD / 5) * 5;
}
