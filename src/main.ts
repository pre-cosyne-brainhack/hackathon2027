// The home page's entry point. The site's other pages load src/page.ts instead.
import "leaflet/dist/leaflet.css";
import "./style.css";
import { APPLICATION_URL, applyState } from "./lib/applications";
import { HOTELS } from "./lib/hotels";
import { MOCK_APPLICATION_URL, readTestInjection } from "./lib/testInjection";
import { renderApply } from "./ui/apply";
import { getElements } from "./ui/elements";
import { initHotelMap } from "./ui/hotelMap";
import { initShell } from "./ui/shell";

initShell();

const els = getElements();

// `?test&applications_open` previews the open state against a placeholder form.
const injection = readTestInjection(window.location.search);
renderApply(els, applyState(injection?.applicationsOpen ? MOCK_APPLICATION_URL : APPLICATION_URL));

initHotelMap(els.hotelMap, HOTELS, els.hotelCards);
