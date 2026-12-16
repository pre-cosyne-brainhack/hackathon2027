// @vitest-environment jsdom
// Each page's id contract, checked both ways: every id a lookup requires is in the page, and every
// id in the page is registered by a lookup (or referenced by the page itself, as the home page's
// section ids are by the navigation's links).
import { expectIdContract, readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import { describe, it } from "vitest";
import { getElements, getShell } from "../../src/ui/elements";

describe("element lookups", () => {
  it("the home page and its lookups agree", () => {
    expectIdContract({ html: readIndexHtml(), lookups: [getShell, getElements] });
  });

  // An FAQ question's id is there to be linked to from outside (`faq/#visa`); src/ui/faq.ts finds
  // it through the URL's fragment, not through a lookup.
  it.each(["faq/index.html", "code-of-conduct/index.html"])("%s and the shell's lookups agree", (file) => {
    const html = readIndexHtml(undefined, file);
    const page = new DOMParser().parseFromString(html, "text/html");
    const questionIds = Array.from(page.querySelectorAll(".faq details[id]"), (question) => question.id);
    expectIdContract({ html, lookups: [getShell], pageOnly: questionIds });
  });
});
