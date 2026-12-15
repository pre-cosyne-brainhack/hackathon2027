import { initThemeToggle } from "@brain-bbqs/ui";
import { THEME_KEY } from "../lib/settings";
import { getShell } from "./elements";

/**
 * Wires what every page shares: the header's light/dark toggle. The pre-paint script injected into
 * each page already applied any stored override, so the toggle only has to flip and persist it,
 * under the key that script reads.
 */
export function initShell(): void {
  initThemeToggle(getShell().themeToggle, { storageKey: THEME_KEY });
}
