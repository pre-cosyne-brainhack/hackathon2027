// Whether applications are open, and where they go. index.html is written in the same state as
// APPLICATION_URL, so it reads correctly before (or without) any script: keep the two in step.

/** The application form, or null while applications are closed. */
export const APPLICATION_URL: string | null =
  "https://docs.google.com/forms/d/e/1FAIpQLSdP4zEL8aSW6fsesEl6ppULgQ_p0eRcb80yjy1MruHx60aSMg/viewform?usp=dialog";

/** What the Apply section shows. */
export interface ApplyState {
  /** Where the call to action goes, or null while it is disabled. */
  href: string | null;
  /** The call to action's own text. */
  label: string;
  /** The status under the Apply section's heading, one entry per line. */
  status: readonly string[];
}

export const CLOSED_STATE: ApplyState = {
  href: null,
  label: "Applications open soon",
  status: ["Applications are not yet open.", "Check back here for when they open."],
};

/** The state for a given application form, closed when there is none. */
export function applyState(url: string | null): ApplyState {
  if (url === null) return CLOSED_STATE;
  return {
    href: url,
    label: "Apply now",
    status: ["Applications are open.", "Apply by January 10, 2027 for priority review."],
  };
}
