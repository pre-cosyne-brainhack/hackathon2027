// The entry point of the site's other pages (FAQ, code of conduct): the shared shell, and the FAQ's
// links to single questions.
import "./style.css";
import { initFaqAnchors } from "./ui/faq";
import { initShell } from "./ui/shell";

initShell();
initFaqAnchors();
