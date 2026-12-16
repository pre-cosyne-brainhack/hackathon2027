// The schedule's print and calendar buttons. The tables in index.html are the one source of the
// schedule: the calendar files are read out of them when a button is pressed, so they always match
// what the page shows.
import { type Session, type Track, buildCalendar } from "../lib/calendar";
import type { AppElements } from "./elements";

/** The class on <html> that has the print stylesheet print the schedule alone. */
export const PRINT_CLASS = "print-schedule";

export const VENUE_ADDRESS = "Agora (floor 1), Mila – Quebec AI Institute, 6650 Rue Saint-Urbain, Montréal, QC H2S 3G9";
export const SCHEDULE_URL = "https://pre-cosyne-brainhack.github.io/hackathon2027/#schedule";

/** "08:30–09:00" or "18:30". */
const TIME = /^(\d{2}:\d{2})(?:\s*[–-]\s*(\d{2}:\d{2}))?$/;

const text = (element: Element): string => element.textContent.replace(/\s+/g, " ").trim();

/** The sessions in the schedule tables under `root`, in the order the page lists them. */
export function readSchedule(root: ParentNode): Session[] {
  const sessions: Session[] = [];
  for (const day of root.querySelectorAll<HTMLElement>(".day[data-date]")) {
    // Present: the selector requires it.
    const date = day.dataset.date as string;
    for (const row of day.querySelectorAll<HTMLTableRowElement>("tbody tr")) {
      const [timeCell, ...cells] = Array.from(row.cells);
      const time = TIME.exec(text(timeCell));
      if (!time) continue;
      const [, start, end] = time;
      const offsite = row.hasAttribute("data-offsite");
      for (const cell of cells) {
        const track: Session["track"] = cell.classList.contains("track-a")
          ? "a"
          : cell.classList.contains("track-b")
            ? "b"
            : "both";
        sessions.push({ date, start, ...(end ? { end } : {}), title: text(cell), track, offsite });
      }
    }
  }
  return sessions;
}

/** The file one track's calendar downloads as. */
export const calendarFileName = (track: Track): string => `pre-cosyne-brainhack-2027-track-${track}.ics`;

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

/** Shows the schedule's buttons and wires them up. */
export function initScheduleExport(
  els: Pick<AppElements, "scheduleActions" | "schedulePrint" | "scheduleCalendars" | "schedule">,
): void {
  els.scheduleActions.hidden = false;

  els.schedulePrint.addEventListener("click", () => {
    document.documentElement.classList.add(PRINT_CLASS);
    window.print();
  });
  window.addEventListener("afterprint", () => document.documentElement.classList.remove(PRINT_CLASS));

  for (const button of els.scheduleCalendars) {
    const track: Track = button.dataset.track === "b" ? "b" : "a";
    button.addEventListener("click", () => {
      const calendar = buildCalendar(readSchedule(els.schedule), {
        track,
        location: VENUE_ADDRESS,
        url: SCHEDULE_URL,
        now: new Date(),
      });
      download(calendar, calendarFileName(track));
    });
  }
}
