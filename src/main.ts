// The home page's entry point. The site's other pages load src/page.ts instead.
import "leaflet/dist/leaflet.css";
import "./style.css";
import { createChoiceStore } from "@brain-bbqs/utils";
import { APPLICATION_URL, applyState } from "./lib/applications";
import { CURRENCIES, type Currency } from "./lib/currency";
import { HOTELS } from "./lib/hotels";
import { CURRENCY_KEY } from "./lib/settings";
import { MOCK_APPLICATION_URL, readTestInjection } from "./lib/testInjection";
import { renderApply } from "./ui/apply";
import { getElements } from "./ui/elements";
import { initHotelMap } from "./ui/hotelMap";
import { initCurrencyToggle, renderPrices } from "./ui/prices";
import { initScheduleExport } from "./ui/schedule";
import { initShell } from "./ui/shell";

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

const showPrices = (currency: Currency): void => {
  renderPrices(els.stay, HOTELS, currency);
  hotelMap.setCurrency(currency);
};
const currencyStore = createChoiceStore<Currency>(CURRENCY_KEY, CURRENCIES);
showPrices(initCurrencyToggle({ control: els.currencyControl, toggle: els.currencyToggle }, currencyStore, showPrices));
