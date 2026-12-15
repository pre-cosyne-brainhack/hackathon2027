import "./style.css";
import { initThemeToggle } from "@brain-bbqs/ui";
import { APPLICATION_URL, applyState } from "./lib/applications";
import { THEME_KEY } from "./lib/settings";
import { MOCK_APPLICATION_URL, readTestInjection } from "./lib/testInjection";
import { renderApply } from "./ui/apply";
import { getElements } from "./ui/elements";

const els = getElements();

// The pre-paint script injected into index.html already applied any stored theme override, so the
// toggle only has to flip and persist it, under the key that script reads.
initThemeToggle(els.themeToggle, { storageKey: THEME_KEY });

// Everything else is static markup; only the application state can change.
// `?test&applications_open` previews the open state against a placeholder form.
const injection = readTestInjection(window.location.search);
renderApply(els, applyState(injection?.applicationsOpen ? MOCK_APPLICATION_URL : APPLICATION_URL));
