// The Canadian/US dollar toggle on "Where to stay". The cards, the summary and the note are written
// in Canadian dollars in index.html, so the page reads right without JS; this rewrites them in the
// visitor's chosen currency, which it remembers.
import { bindSegmented, selectSegment } from "@brain-bbqs/ui";
import type { ChoiceStore } from "@brain-bbqs/utils";
import { CAD_PER_USD, type Currency, RATE_AS_OF } from "../lib/currency";
import { type Hotel, formatPrice, summarizeHotels } from "../lib/hotels";

/** What a converted price is explained by, in the note under the cards. */
export const CONVERSION_NOTE = ` (shown in US dollars at US$1 = CA$${CAD_PER_USD}, ${RATE_AS_OF})`;

/** Rewrites every price under `root` (each card's, the summary's, and the note) in `currency`. */
export function renderPrices(root: ParentNode, hotels: readonly Hotel[], currency: Currency): void {
  for (const hotel of hotels) {
    for (const cell of root.querySelectorAll(`[data-hotel="${hotel.id}"] [data-stat="price"]`)) {
      cell.textContent = formatPrice(hotel.price, currency);
    }
  }
  for (const cell of root.querySelectorAll('[data-summary="price"]')) {
    cell.textContent = summarizeHotels(hotels, currency).price;
  }
  for (const note of root.querySelectorAll("[data-currency-note]")) {
    note.textContent = currency === "CAD" ? "" : CONVERSION_NOTE;
  }
}

export interface CurrencyToggle {
  /** What wraps the toggle and its label; hidden until there is a script to act on it. */
  control: HTMLElement;
  /** The segmented control itself, one button per currency, each carrying `data-currency`. */
  toggle: HTMLElement;
}

/**
 * Shows the toggle, set to the stored currency (Canadian dollars when none is stored), and hands
 * each choice to `onChange` after storing it. Returns the currency it started on.
 */
export function initCurrencyToggle(
  { control, toggle }: CurrencyToggle,
  store: ChoiceStore<Currency>,
  onChange: (currency: Currency) => void,
): Currency {
  const initial = store.load() ?? "CAD";
  selectSegment(toggle, initial);
  control.hidden = false;
  bindSegmented(toggle, (value) => {
    const currency: Currency = value === "USD" ? "USD" : "CAD";
    store.save(currency);
    onChange(currency);
  });
  return initial;
}
