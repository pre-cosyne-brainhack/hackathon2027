import type { ApplyState } from "../lib/applications";
import type { AppElements } from "./elements";

/**
 * Points the Apply section's call to action at the form, or leaves it disabled. A disabled one is an
 * anchor with no href, which browsers neither focus nor follow, marked aria-disabled for readers.
 */
export function renderApply(els: Pick<AppElements, "applyLink" | "applyStatus">, state: ApplyState): void {
  const link = els.applyLink;
  link.textContent = state.label;
  if (state.href === null) {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
  } else {
    link.href = state.href;
    link.removeAttribute("aria-disabled");
  }
  els.applyStatus.replaceChildren(
    ...state.status.flatMap((line, i) => (i === 0 ? [line] : [document.createElement("br"), line])),
  );
}
