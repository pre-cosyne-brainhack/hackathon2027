import "./style.css";
import { initThemeToggle, initWhatsNew, renderVersion } from "@brain-bbqs/ui";
import changelog from "../CHANGELOG.md?raw";
import { APPLICATION_URL, applyState } from "./lib/applications";
import { THEME_KEY } from "./lib/settings";
import { MOCK_APPLICATION_URL, readTestInjection } from "./lib/testInjection";
import { renderApply } from "./ui/apply";
import { getElements, getShell } from "./ui/elements";

const shell = getShell();
const els = getElements();

// ---------------------------------------------------------------------------------------------
// The shared shell: the footer version stamp, the "What's New" modal and the light/dark toggle,
// wired the same way as in every app built from the BBQS web-app template.
// ---------------------------------------------------------------------------------------------

renderVersion(shell.versionIndicator, __APP_VERSION__);

initWhatsNew(els.whatsNew, { changelog });

// The pre-paint script injected into index.html already applied any stored theme override, so the
// toggle only has to flip and persist it, under the key that script reads.
initThemeToggle(shell.themeToggle, { storageKey: THEME_KEY });

// ---------------------------------------------------------------------------------------------
// The page: everything else is static markup; only the application state can change.
// ---------------------------------------------------------------------------------------------

// `?test&applications_open` previews the open state against a placeholder form.
const injection = readTestInjection(window.location.search);
renderApply(els, applyState(injection?.applicationsOpen ? MOCK_APPLICATION_URL : APPLICATION_URL));
