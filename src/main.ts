// The home page's entry point. The FAQ and code-of-conduct pages load src/page.ts instead.
import "./style.css";
import { APPLICATION_URL, applyState } from "./lib/applications";
import { MOCK_APPLICATION_URL, readTestInjection } from "./lib/testInjection";
import { renderApply } from "./ui/apply";
import { getElements } from "./ui/elements";
import { initShell } from "./ui/shell";

initShell();

// Everything else is static markup; only the application state can change.
// `?test&applications_open` previews the open state against a placeholder form.
const injection = readTestInjection(window.location.search);
renderApply(getElements(), applyState(injection?.applicationsOpen ? MOCK_APPLICATION_URL : APPLICATION_URL));
