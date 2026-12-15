// The home page's entry point. The site's other pages load src/page.ts instead.
import "leaflet/dist/leaflet.css";
import "./style.css";
import { APPLICATION_URL, applyState } from "./lib/applications";
import { HOTELS } from "./lib/hotels";
import { MOCK_APPLICATION_URL, readTestInjection } from "./lib/testInjection";
import { renderApply } from "./ui/apply";
import { getElements } from "./ui/elements";
import { initHotelMap } from "./ui/hotelMap";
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
initHotelMap(els.hotelMap, HOTELS, els.hotelCards, { tiles: !injection?.staticMaps });
