// The home page's entry point. The site's other pages load src/page.ts instead.
import "leaflet/dist/leaflet.css";
import "./style.css";
import { createChoiceStore } from "@brain-bbqs/utils";
import { APPLICATION_URL, applyState } from "./lib/applications";
import { CURRENCIES, type Currency } from "./lib/currency";
import { DISTANCE_UNITS, type DistanceUnit } from "./lib/geo";
import { DEFAULT_UNITS, HOTELS, type Units } from "./lib/hotels";
import { CURRENCY_KEY, DISTANCE_KEY } from "./lib/settings";
import { MOCK_APPLICATION_URL, readTestInjection } from "./lib/testInjection";
import { readUnitParams, writeUnitParams } from "./lib/unitLinks";
import { renderApply } from "./ui/apply";
import { getElements } from "./ui/elements";
import { initHotelMap } from "./ui/hotelMap";
import { initScheduleExport } from "./ui/schedule";
import { initShell } from "./ui/shell";
import { initUnitToggle, renderUnits } from "./ui/units";

initShell();

const els = getElements();

// `?test&applications_open` previews the open state against a placeholder form; `?test&static_maps`
// leaves OpenStreetMap's content out of both maps (see lib/testInjection.ts).
const injection = readTestInjection(window.location.search);
renderApply(els, applyState(injection?.applicationsOpen ? MOCK_APPLICATION_URL : APPLICATION_URL));
initScheduleExport(els);

// The venue map is lazy-loaded far below the fold, so it has not started loading when this runs.
if (injection?.staticMaps) els.venueMap.src = "about:blank";
const hotelMap = initHotelMap(els.hotelMap, HOTELS, els.hotelCards, { tiles: !injection?.staticMaps });

// The units in view are kept in the address (see lib/unitLinks.ts), so a copied link opens in them.
const linked = readUnitParams(window.location.search);
let units = DEFAULT_UNITS;
const showUnits = (change: Partial<Units>): void => {
  units = { ...units, ...change };
  renderUnits(els.stay, HOTELS, units);
  hotelMap.setUnits(units);
  const { pathname, search, hash } = window.location;
  const next = writeUnitParams(search, units);
  if (next !== search) window.history.replaceState(window.history.state, "", `${pathname}${next}${hash}`);
};
const control = els.unitControls;
showUnits({
  distance: initUnitToggle(
    { control, toggle: els.distanceToggle },
    createChoiceStore<DistanceUnit>(DISTANCE_KEY, DISTANCE_UNITS),
    DISTANCE_UNITS,
    (distance) => showUnits({ distance }),
    linked.distance,
  ),
  currency: initUnitToggle(
    { control, toggle: els.currencyToggle },
    createChoiceStore<Currency>(CURRENCY_KEY, CURRENCIES),
    CURRENCIES,
    (currency) => showUnits({ currency }),
    linked.currency,
  ),
});
