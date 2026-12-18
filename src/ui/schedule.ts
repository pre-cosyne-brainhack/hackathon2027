// The schedule's print and calendar buttons, and its rows' heights. The tables in index.html are the
// one source of the schedule: the calendar file is read out of them when its button is pressed, so
// it always matches what the page shows.
import { type Session, buildCalendar, minutesBetween } from "../lib/calendar";
import type { AppElements } from "./elements";

/** The class on <html> that has the print stylesheet print the schedule alone. */
export const PRINT_CLASS = "print-schedule";

export const VENUE_ADDRESS = "Agora (floor 1), Mila – Quebec AI Institute, 6650 Rue Saint-Urbain, Montréal, QC H2S 3G9";
export const SCHEDULE_URL = "https://pre-cosyne-brainhack.github.io/hackathon2027/#schedule";

/** "08:30–09:00" or "18:30". */
const TIME = /^(\d{2}:\d{2})(?:\s*[–-]\s*(\d{2}:\d{2}))?$/;

const text = (element: Element): string => element.textContent.replace(/\s+/g, " ").trim();

/** A cell's text without its decorative parts, such as the session emoji. */
function titleText(cell: Element): string {
  const copy = cell.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return text(copy);
}

/** Each timed row of the schedule tables under `root`, with its date and its time's parts. */
function* timedRows(
  root: ParentNode,
): Generator<{ row: HTMLTableRowElement; date: string; start: string; end?: string }> {
  for (const day of root.querySelectorAll<HTMLElement>(".day[data-date]")) {
    // Present: the selector requires it.
    const date = day.dataset.date as string;
    for (const row of day.querySelectorAll<HTMLTableRowElement>("tbody tr")) {
      const time = TIME.exec(text(row.cells[0]));
      if (!time) continue;
      const [, start, end] = time;
      yield { row, date, start, ...(end ? { end } : {}) };
    }
  }
}

/** The sessions in the schedule tables under `root`, in the order the page lists them. */
export function readSchedule(root: ParentNode): Session[] {
  const sessions: Session[] = [];
  for (const { row, date, start, end } of timedRows(root)) {
    const offsite = row.hasAttribute("data-offsite");
    for (const cell of Array.from(row.cells).slice(1)) {
      // The optional column's heading says what its sessions are; a calendar event has to say so itself.
      const title = cell.classList.contains("optional") ? `Optional: ${titleText(cell)}` : titleText(cell);
      sessions.push({ date, start, ...(end ? { end } : {}), title, offsite });
    }
  }
  return sessions;
}

/** Gives each row with an end time its length in minutes, as `--minutes`, which the stylesheet turns
 * into its height. */
export function sizeScheduleRows(root: ParentNode): void {
  for (const { row, start, end } of timedRows(root)) {
    if (end) row.style.setProperty("--minutes", String(minutesBetween(start, end)));
  }
}

/** The file the calendar downloads as. */
export const CALENDAR_FILE_NAME = "pre-cosyne-brainhack-2027.ics";

function download(contents: string, fileName: string): void {
  const url = URL.createObjectURL(new Blob([contents], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // Revoked a moment later: some browsers start reading the file only after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Sizes the schedule's rows, and shows its buttons and wires them up. */
export function initSchedule(
  els: Pick<AppElements, "scheduleActions" | "schedulePrint" | "scheduleCalendar" | "schedule">,
): void {
  sizeScheduleRows(els.schedule);
  els.scheduleActions.hidden = false;

  els.schedulePrint.addEventListener("click", () => {
    document.documentElement.classList.add(PRINT_CLASS);
    window.print();
  });
  window.addEventListener("afterprint", () => document.documentElement.classList.remove(PRINT_CLASS));

  els.scheduleCalendar.addEventListener("click", () => {
    const calendar = buildCalendar(readSchedule(els.schedule), {
      location: VENUE_ADDRESS,
      url: SCHEDULE_URL,
      now: new Date(),
    });
    download(calendar, CALENDAR_FILE_NAME);
  });
}
