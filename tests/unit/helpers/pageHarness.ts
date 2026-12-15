// The harness for src/page.ts, the entry point of the FAQ and code-of-conduct pages, booted against
// the FAQ page's markup (both pages carry the same shell). See mainHarness.ts for the home page.
import { createMainHarness, readIndexHtml } from "@brain-bbqs/test-utils/vitest";

export const { bootMain: bootPage } = createMainHarness({
  importMain: () => import("../../../src/page"),
  indexHtml: readIndexHtml(undefined, "faq/index.html"),
});
export { el } from "@brain-bbqs/test-utils/vitest";
