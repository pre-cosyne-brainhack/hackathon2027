// Typed lookups for the static markup in index.html. Every id the page's script touches is
// registered here, so a renamed or dropped element fails on import (and in the boot smoke test)
// rather than as a null dereference later.
import { getShellElements, getWhatsNewElements, required } from "@brain-bbqs/ui";

/** The shell's theme toggle and version stamp, looked up by @brain-bbqs/ui (no account menu here). */
export function getShell() {
  return getShellElements({ themeToggle: "theme-toggle" });
}

export function getElements() {
  return {
    applyLinks: [required<HTMLAnchorElement>("hero-apply"), required<HTMLAnchorElement>("apply-cta")],
    applyStatus: required<HTMLParagraphElement>("apply-status"),
    whatsNew: getWhatsNewElements(),
  };
}

export type AppElements = ReturnType<typeof getElements>;
