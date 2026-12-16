/**
 * Ties the FAQ's questions to the URL's fragment, both ways. A link to one question (`faq/#visa`)
 * opens it, on load and whenever the fragment changes, rather than landing on its closed heading.
 * Opening a question by hand, or clicking inside the answer of one that is already open, puts its
 * id in the address bar, ready to copy, and closing it takes the id out again. The address is
 * replaced rather than pushed, so neither scrolls the page or adds a history entry. The id comes
 * from the URL, so it is looked up here rather than registered in `elements.ts`.
 */
export function initFaqAnchors(): void {
  const openTarget = (): void => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target instanceof HTMLDetailsElement) target.open = true;
  };
  openTarget();
  window.addEventListener("hashchange", openTarget);

  for (const question of Array.from(document.querySelectorAll<HTMLDetailsElement>("details[id]"))) {
    const fragment = `#${question.id}`;
    question.addEventListener("toggle", () => {
      if (question.open) history.replaceState(null, "", fragment);
      else if (window.location.hash === fragment) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
    // A click on the summary is about to toggle the question, which the listener above handles.
    question.addEventListener("click", (event) => {
      const onSummary = event.target instanceof Element && event.target.closest("summary") !== null;
      if (question.open && !onSummary) history.replaceState(null, "", fragment);
    });
  }
}
