// @vitest-environment jsdom
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import type { ChoiceStore } from "@brain-bbqs/utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Currency } from "../../src/lib/currency";
import { HOTELS, formatPrice, summarizeHotels } from "../../src/lib/hotels";
import { CONVERSION_NOTE, initCurrencyToggle, renderPrices } from "../../src/ui/prices";

const stay = (): HTMLElement => {
  const page = new DOMParser().parseFromString(readIndexHtml(), "text/html");
  return document.importNode(page.getElementById("stay") as HTMLElement, true);
};

const text = (root: ParentNode, selector: string): string => root.querySelector(selector)?.textContent ?? "";

describe("renderPrices, on the real hotel cards", () => {
  it.each(["USD", "CAD"] as const)("writes every price in %s", (currency) => {
    const root = stay();
    renderPrices(root, HOTELS, currency);
    for (const hotel of HOTELS) {
      expect(text(root, `[data-hotel="${hotel.id}"] [data-stat="price"]`)).toBe(formatPrice(hotel.price, currency));
    }
    expect(text(root, '[data-summary="price"]')).toBe(summarizeHotels(HOTELS, currency).price);
  });

  it("explains a conversion in the note, and says nothing extra in Canadian dollars", () => {
    const root = stay();
    renderPrices(root, HOTELS, "USD");
    expect(text(root, "[data-currency-note]")).toBe(CONVERSION_NOTE);
    renderPrices(root, HOTELS, "CAD");
    expect(text(root, "[data-currency-note]")).toBe("");
  });
});

describe("initCurrencyToggle", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  function build(stored: Currency | null) {
    const root = stay();
    document.body.append(root);
    const control = root.querySelector<HTMLElement>("#currency-control") as HTMLElement;
    const toggle = root.querySelector<HTMLElement>("#currency-toggle") as HTMLElement;
    const store: ChoiceStore<Currency> = {
      key: "test.currency",
      values: ["CAD", "USD"],
      load: vi.fn(() => stored),
      save: vi.fn(),
      clear: vi.fn(),
    };
    const onChange = vi.fn();
    const initial = initCurrencyToggle({ control, toggle }, store, onChange);
    const button = (currency: Currency): HTMLButtonElement =>
      toggle.querySelector(`[data-currency="${currency}"]`) as HTMLButtonElement;
    return { control, store, onChange, initial, button };
  }

  it("shows the toggle, on Canadian dollars when nothing is stored", () => {
    const { control, initial, button } = build(null);
    expect(control.hidden).toBe(false);
    expect(initial).toBe("CAD");
    expect(button("CAD").getAttribute("aria-pressed")).toBe("true");
  });

  it("starts on the stored currency", () => {
    const { initial, button } = build("USD");
    expect(initial).toBe("USD");
    expect(button("USD").getAttribute("aria-pressed")).toBe("true");
    expect(button("CAD").getAttribute("aria-pressed")).toBe("false");
  });

  it.each(["USD", "CAD"] as const)("stores and passes on a switch to %s", (currency) => {
    const { store, onChange, button } = build(currency === "USD" ? "CAD" : "USD");
    button(currency).click();
    expect(store.save).toHaveBeenCalledWith(currency);
    expect(onChange).toHaveBeenCalledWith(currency);
    expect(button(currency).getAttribute("aria-pressed")).toBe("true");
  });
});
