// @vitest-environment jsdom
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import type { ChoiceStore } from "@brain-bbqs/utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CURRENCIES, type Currency } from "../../src/lib/currency";
import { DISTANCE_UNITS, type DistanceUnit } from "../../src/lib/geo";
import { DEFAULT_UNITS, HOTELS, formatPrice, hotelDistance } from "../../src/lib/hotels";
import { CONVERSION_NOTE, initUnitToggle, renderUnits } from "../../src/ui/units";

const stay = (): HTMLElement => {
  const page = new DOMParser().parseFromString(readIndexHtml(), "text/html");
  return document.importNode(page.getElementById("stay") as HTMLElement, true);
};

const text = (root: ParentNode, selector: string): string => root.querySelector(selector)?.textContent ?? "";

describe("renderUnits, on the real hotel cards", () => {
  it.each([
    ["USD", "mi"],
    ["CAD", "km"],
  ] as const)("writes every rate in %s and every distance in %s", (currency, distance) => {
    const root = stay();
    renderUnits(root, HOTELS, { currency, distance });
    for (const hotel of HOTELS) {
      const card = `[data-hotel="${hotel.id}"]`;
      expect(text(root, `${card} [data-stat="price"]`)).toBe(formatPrice(hotel.price, currency));
      expect(text(root, `${card} [data-stat="distance"]`)).toBe(hotelDistance(hotel, distance));
    }
  });

  it("explains a conversion in the note, and says nothing extra in Canadian dollars", () => {
    const root = stay();
    renderUnits(root, HOTELS, { ...DEFAULT_UNITS, currency: "USD" });
    expect(text(root, "[data-currency-note]")).toBe(CONVERSION_NOTE);
    renderUnits(root, HOTELS, DEFAULT_UNITS);
    expect(text(root, "[data-currency-note]")).toBe("");
  });
});

describe("initUnitToggle, on the real toggles", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  function storeOf<T extends string>(values: readonly T[], stored: T | null): ChoiceStore<T> {
    return { key: "test.unit", values, load: vi.fn(() => stored), save: vi.fn(), clear: vi.fn() };
  }

  function buildCurrency(stored: Currency | null, linked: Currency | null = null) {
    const root = stay();
    document.body.append(root);
    const control = root.querySelector<HTMLElement>("#unit-controls") as HTMLElement;
    const toggle = root.querySelector<HTMLElement>("#currency-toggle") as HTMLElement;
    const store = storeOf(CURRENCIES, stored);
    const onChange = vi.fn();
    const initial = initUnitToggle({ control, toggle }, store, CURRENCIES, onChange, linked);
    const button = (currency: string): HTMLButtonElement =>
      toggle.querySelector(`[data-currency="${currency}"]`) as HTMLButtonElement;
    return { control, toggle, store, onChange, initial, button };
  }

  it("shows the toggles, on the first choice when nothing is stored", () => {
    const { control, initial, button } = buildCurrency(null);
    expect(control.hidden).toBe(false);
    expect(initial).toBe("CAD");
    expect(button("CAD").getAttribute("aria-pressed")).toBe("true");
  });

  it("starts on the stored choice", () => {
    const { initial, button } = buildCurrency("USD");
    expect(initial).toBe("USD");
    expect(button("USD").getAttribute("aria-pressed")).toBe("true");
    expect(button("CAD").getAttribute("aria-pressed")).toBe("false");
  });

  it.each([
    ["CAD", "USD"],
    [null, "USD"],
    ["USD", "CAD"],
  ] as const)("starts on the linked choice over the stored one (%s), without storing it", (stored, linked) => {
    const { initial, store, button } = buildCurrency(stored, linked);
    expect(initial).toBe(linked);
    expect(button(linked).getAttribute("aria-pressed")).toBe("true");
    expect(store.save).not.toHaveBeenCalled();
  });

  it.each(["USD", "CAD"] as const)("stores and passes on a switch to %s", (currency) => {
    const { store, onChange, button } = buildCurrency(currency === "USD" ? "CAD" : "USD");
    button(currency).click();
    expect(store.save).toHaveBeenCalledWith(currency);
    expect(onChange).toHaveBeenCalledWith(currency);
    expect(button(currency).getAttribute("aria-pressed")).toBe("true");
  });

  it("falls back to the first choice for a segment it does not offer", () => {
    const root = stay();
    document.body.append(root);
    const control = root.querySelector<HTMLElement>("#unit-controls") as HTMLElement;
    const toggle = root.querySelector<HTMLElement>("#currency-toggle") as HTMLElement;
    const stray = document.createElement("button");
    stray.type = "button";
    stray.dataset.currency = "EUR";
    toggle.append(stray);
    const store = storeOf(CURRENCIES, "USD");
    const onChange = vi.fn();
    initUnitToggle({ control, toggle }, store, CURRENCIES, onChange);
    stray.click();
    expect(store.save).toHaveBeenCalledWith("CAD");
    expect(onChange).toHaveBeenCalledWith("CAD");
  });

  it("drives the distance toggle the same way", () => {
    const root = stay();
    document.body.append(root);
    const control = root.querySelector<HTMLElement>("#unit-controls") as HTMLElement;
    const toggle = root.querySelector<HTMLElement>("#distance-toggle") as HTMLElement;
    const store = storeOf<DistanceUnit>(DISTANCE_UNITS, null);
    const onChange = vi.fn();
    expect(initUnitToggle({ control, toggle }, store, DISTANCE_UNITS, onChange)).toBe("km");
    toggle.querySelector<HTMLButtonElement>('[data-distance="mi"]')?.click();
    expect(store.save).toHaveBeenCalledWith("mi");
    expect(onChange).toHaveBeenCalledWith("mi");
  });
});
