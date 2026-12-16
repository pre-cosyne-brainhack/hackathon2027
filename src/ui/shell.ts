import { initThemeToggle } from "@brain-bbqs/ui";
import { THEME_KEY } from "../lib/settings";
import { getShell } from "./elements";

/**
 * Wires what every page shares: the header's light/dark toggle, and printing in the light theme
 * (the dark theme's light text would print nearly invisible on white paper). The pre-paint script
 * injected into each page already applied any stored override, so the toggle only has to flip and
 * persist it, under the key that script reads.
 */
export function initShell(): void {
  initThemeToggle(getShell().themeToggle, { storageKey: THEME_KEY });

  const root = document.documentElement;
  let themeBeforePrint: string | null = null;
  window.addEventListener("beforeprint", () => {
    themeBeforePrint = root.getAttribute("data-theme");
    root.setAttribute("data-theme", "light");
  });
  window.addEventListener("afterprint", () => {
    if (themeBeforePrint === null) root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", themeBeforePrint);
  });
}
