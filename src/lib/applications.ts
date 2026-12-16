// Whether applications are open, and where they go. The page is written in the "opening soon"
// state, so it reads correctly before (or without) any script; setting APPLICATION_URL is the one
// change that opens applications everywhere the page offers them.

/** The application form. Null until applications open. */
export const APPLICATION_URL: string | null = null;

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
  status: ["Applications are not yet open.", "Join the mailing list to be notified when they open."],
};

/** The state for a given application form, closed when there is none. */
export function applyState(url: string | null): ApplyState {
  if (url === null) return CLOSED_STATE;
  return {
    href: url,
    label: "Apply now",
    status: ["Applications are open.", "Space is limited, so apply early."],
  };
}
