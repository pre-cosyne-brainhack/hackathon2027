// Typed lookups for the static markup in index.html. Every id the page's script touches is
// registered here, so a renamed or dropped element fails on import (and in the boot smoke test)
// rather than as a null dereference later.
import { required } from "@brain-bbqs/ui";

export function getElements() {
  return {
    themeToggle: required<HTMLButtonElement>("theme-toggle"),
    applyLinks: [required<HTMLAnchorElement>("hero-apply"), required<HTMLAnchorElement>("apply-cta")],
    applyStatus: required<HTMLParagraphElement>("apply-status"),
  };
}

export type AppElements = ReturnType<typeof getElements>;
