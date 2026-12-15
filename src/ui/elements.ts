// Typed lookups for the static markup in the site's pages. Every id a script touches is registered
// here, so a renamed or dropped element fails on import (and in the boot smoke tests) rather than as
// a null dereference later.
import { required } from "@brain-bbqs/ui";

/** What every page carries: the header's theme toggle. */
export function getShell() {
  return {
    themeToggle: required<HTMLButtonElement>("theme-toggle"),
  };
}

/** What only the home page carries: the application calls to action and the two maps. */
export function getElements() {
  return {
    applyLinks: [required<HTMLAnchorElement>("hero-apply"), required<HTMLAnchorElement>("apply-cta")],
    applyStatus: required<HTMLParagraphElement>("apply-status"),
    venueMap: required<HTMLIFrameElement>("venue-map"),
    hotelMap: required<HTMLDivElement>("hotel-map"),
    hotelCards: Array.from(document.querySelectorAll<HTMLElement>("[data-hotel]")),
  };
}

export type AppElements = ReturnType<typeof getElements>;
