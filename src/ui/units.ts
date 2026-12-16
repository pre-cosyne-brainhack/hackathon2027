// The unit toggles on "Where to stay": Canadian or US dollars, kilometers or miles. The cards and the
// note under them are written in Canadian dollars and kilometers in index.html, so the page reads
// right without JS; this rewrites them in the visitor's chosen units, which it remembers (and main.ts
// keeps in the page's address, see lib/unitLinks.ts).
import { bindSegmented, selectSegment } from "@brain-bbqs/ui";
import type { ChoiceStore } from "@brain-bbqs/utils";
import { CAD_PER_USD, RATE_AS_OF } from "../lib/currency";
import { type Hotel, type Units, formatPrice, hotelDistance } from "../lib/hotels";

/** What a converted price is explained by, in the note under the cards. */
export const CONVERSION_NOTE = ` (shown in US dollars at US$1 = CA$${CAD_PER_USD}, ${RATE_AS_OF})`;

/** Rewrites every rate and distance under `root` (each card's, and the note's) in `units`. */
export function renderUnits(root: ParentNode, hotels: readonly Hotel[], { currency, distance }: Units): void {
  for (const hotel of hotels) {
    const card = `[data-hotel="${hotel.id}"]`;
    for (const cell of root.querySelectorAll(`${card} [data-stat="price"]`)) {
      cell.textContent = formatPrice(hotel.price, currency);
    }
    for (const cell of root.querySelectorAll(`${card} [data-stat="distance"]`)) {
      cell.textContent = hotelDistance(hotel, distance);
    }
  }
  for (const note of root.querySelectorAll("[data-currency-note]")) {
    note.textContent = currency === "CAD" ? "" : CONVERSION_NOTE;
  }
}

export interface UnitToggle {
  /** What wraps the toggles and their labels; hidden until there is a script to act on them. */
  control: HTMLElement;
  /** The segmented control itself, one button per choice, each carrying its choice as its first
   * `data-*` attribute. */
  toggle: HTMLElement;
}

/**
 * Shows the control, sets the toggle to the choice the page's link names, else the stored one, else
 * the first of `choices`, and hands each new choice to `onChange` after storing it. A linked choice is
 * shown without being stored: the visitor's own choice is the one they click. Returns the choice it
 * started on.
 */
export function initUnitToggle<T extends string>(
  { control, toggle }: UnitToggle,
  store: ChoiceStore<T>,
  choices: readonly [T, ...T[]],
  onChange: (choice: T) => void,
  linked: T | null = null,
): T {
  const [fallback] = choices;
  const initial = linked ?? store.load() ?? fallback;
  selectSegment(toggle, initial);
  control.hidden = false;
  bindSegmented(toggle, (value) => {
    const choice = choices.find((candidate) => candidate === value) ?? fallback;
    store.save(choice);
    onChange(choice);
  });
  return initial;
}
