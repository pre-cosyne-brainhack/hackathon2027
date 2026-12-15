import type { ApplyState } from "../lib/applications";
import type { AppElements } from "./elements";

/**
 * Points every "apply" call to action at the form, or leaves them disabled. A disabled one is an
 * anchor with no href, which browsers neither focus nor follow, marked aria-disabled for readers.
 */
export function renderApply(els: Pick<AppElements, "applyLinks" | "applyStatus">, state: ApplyState): void {
  for (const link of els.applyLinks) {
    link.textContent = state.label;
    if (state.href === null) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
    } else {
      link.href = state.href;
      link.removeAttribute("aria-disabled");
    }
  }
  els.applyStatus.textContent = state.status;
}
