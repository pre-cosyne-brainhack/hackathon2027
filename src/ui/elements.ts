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

/** What only the home page carries: the application's call to action, the schedule's buttons, the
 * unit toggles and the two maps. */
export function getElements() {
  return {
    schedule: required<HTMLElement>("schedule"),
    scheduleActions: required<HTMLDivElement>("schedule-actions"),
    schedulePrint: required<HTMLButtonElement>("schedule-print"),
    scheduleCalendars: [
      required<HTMLButtonElement>("schedule-calendar-a"),
      required<HTMLButtonElement>("schedule-calendar-b"),
    ],
    applyLink: required<HTMLAnchorElement>("apply-cta"),
    applyStatus: required<HTMLParagraphElement>("apply-status"),
    venueMap: required<HTMLIFrameElement>("venue-map"),
    stay: required<HTMLElement>("stay"),
    unitControls: required<HTMLDivElement>("unit-controls"),
    distanceToggle: required<HTMLDivElement>("distance-toggle"),
    currencyToggle: required<HTMLDivElement>("currency-toggle"),
    hotelMap: required<HTMLDivElement>("hotel-map"),
    hotelCards: Array.from(document.querySelectorAll<HTMLElement>("[data-hotel]")),
  };
}

export type AppElements = ReturnType<typeof getElements>;
