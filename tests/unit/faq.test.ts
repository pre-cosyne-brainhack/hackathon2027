// @vitest-environment jsdom
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import { beforeEach, describe, expect, it } from "vitest";
import { initFaqAnchors } from "../../src/ui/faq";

const details = (id: string): HTMLDetailsElement => {
  const element = document.getElementById(id);
  if (!(element instanceof HTMLDetailsElement)) throw new Error(`no <details id="${id}">`);
  return element;
};

describe("initFaqAnchors", () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<details id="visa"><summary>Visa?</summary><p>Yes.</p></details>' +
      '<details id="food"><summary>Food?</summary><p>Yes.</p></details><p id="note"></p>';
    window.location.hash = "";
  });

  it("opens the question the URL names on load, and no other", () => {
    window.location.hash = "#visa";
    initFaqAnchors();
    expect(details("visa").open).toBe(true);
    expect(details("food").open).toBe(false);
  });

  it("opens a question when the fragment changes to it", () => {
    initFaqAnchors();
    expect(details("food").open).toBe(false);
    window.location.hash = "#food";
    window.dispatchEvent(new Event("hashchange"));
    expect(details("food").open).toBe(true);
  });

  it.each(["", "#note", "#missing"])("opens nothing for the fragment %j", (hash) => {
    window.location.hash = hash;
    initFaqAnchors();
    expect(document.querySelectorAll("details[open]").length).toBe(0);
  });

  it("puts a question's id in the address when it is opened by hand, replacing the last one", () => {
    initFaqAnchors();
    const before = history.length;
    for (const id of ["visa", "food"]) {
      details(id).open = true;
      details(id).dispatchEvent(new Event("toggle"));
      expect(window.location.hash).toBe(`#${id}`);
    }
    expect(history.length).toBe(before);
  });

  it("takes the id out of the address when that question is closed, and leaves another's alone", () => {
    initFaqAnchors();
    for (const id of ["visa", "food"]) {
      details(id).open = true;
      details(id).dispatchEvent(new Event("toggle"));
    }
    details("visa").open = false;
    details("visa").dispatchEvent(new Event("toggle"));
    expect(window.location.hash).toBe("#food");
    details("food").open = false;
    details("food").dispatchEvent(new Event("toggle"));
    expect(window.location.hash).toBe("");
  });

  it("moves the address to an open question when its answer is clicked", () => {
    initFaqAnchors();
    for (const id of ["visa", "food"]) {
      details(id).open = true;
      details(id).dispatchEvent(new Event("toggle"));
    }
    expect(window.location.hash).toBe("#food");
    details("visa").querySelector("p")?.click();
    expect(window.location.hash).toBe("#visa");
  });

  it("leaves the address alone for a click on a summary, or inside a closed question", () => {
    initFaqAnchors();
    details("food").open = true;
    details("food").dispatchEvent(new Event("toggle"));
    details("visa").open = true;
    details("visa")
      .querySelector("summary")
      ?.dispatchEvent(new Event("click", { bubbles: true }));
    expect(window.location.hash).toBe("#food");
    details("visa").open = false;
    details("visa").querySelector("p")?.click();
    expect(window.location.hash).toBe("#food");
  });
});

describe("the FAQ page", () => {
  const page = new DOMParser().parseFromString(readIndexHtml(undefined, "faq/index.html"), "text/html");
  const questions = Array.from(page.querySelectorAll(".faq details"));

  it("gives every question an id of its own, to link to", () => {
    const ids = questions.map((question) => question.id);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z-]*$/);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
