// Builds an iCalendar (.ics) file of the schedule. Times are Montréal wall-clock times, so the file
// carries the America/Toronto zone's rules and every time names it; a calendar app then shows each session at
// the right local time wherever its owner is.

/** One row of the schedule, as the page shows it. */
export interface Session {
  /** "2027-03-09". */
  date: string;
  /** "08:30". */
  start: string;
  /** "09:00", or absent for a session the page gives only a start time. */
  end?: string;
  title: string;
  /** Held away from the venue (the group dinner), so it carries no location. */
  offsite?: boolean;
}

export interface CalendarOptions {
  /** Where every session but the off-site ones takes place. */
  location: string;
  /** The page the schedule comes from, linked from every event. */
  url: string;
  /** When the file was made (DTSTAMP); a parameter so a test can pin it. */
  now: Date;
}

export const CALENDAR_NAME = "Pre-COSYNE Brainhack 2027";

/** A session the page gives no end time for is put down as this long. */
export const DEFAULT_MINUTES = 60;

const TIME_ZONE = "America/Toronto";

/** Montréal's time zone, in the form iCalendar files carry one: daylight time from the second
 * Sunday of March to the first Sunday of November. */
const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  `TZID:${TIME_ZONE}`,
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0400",
  "TZNAME:EDT",
  "DTSTART:19700308T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0400",
  "TZOFFSETTO:-0500",
  "TZNAME:EST",
  "DTSTART:19701101T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

/** Escapes a value for an iCalendar text property. */
export function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Folds a content line to at most 75 octets per line, as iCalendar requires. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    // Continuation lines start with a space, which counts against their 75.
    const limit = parts.length === 0 ? 75 : 74;
    if (encoder.encode(current + char).length > limit) {
      parts.push(current);
      current = char;
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts.join("\r\n ");
}

/** "2027-03-09" and "08:30" as an iCalendar local date-time, "20270309T083000". */
function localDateTime(date: string, time: string): string {
  return `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;
}

/** The minutes from one time of day to a later one: 150 from "10:00" to "12:30". */
export function minutesBetween(start: string, end: string): number {
  const minutes = (time: string): number => {
    const [hours, mins] = time.split(":").map(Number);
    return hours * 60 + mins;
  };
  return minutes(end) - minutes(start);
}

/** A start time moved on by `minutes`, within the same day. */
export function addMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  const total = hours * 60 + mins + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** A UTC instant as iCalendar writes one, "20261215T120000Z". */
function utcStamp(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** A stable identifier, so re-importing an updated file replaces events rather than duplicating them. */
function uid(session: Session): string {
  const slug = session.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${session.date}-${session.start.replace(":", "")}-${slug}@pre-cosyne-brainhack.github.io`;
}

/** The .ics text of the schedule. */
export function buildCalendar(sessions: readonly Session[], { location, url, now }: CalendarOptions): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pre-COSYNE Brainhack//hackathon2027//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(CALENDAR_NAME)}`,
    `X-WR-TIMEZONE:${TIME_ZONE}`,
    ...VTIMEZONE,
  ];
  for (const session of sessions) {
    const end = session.end ?? addMinutes(session.start, DEFAULT_MINUTES);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid(session)}`,
      `DTSTAMP:${utcStamp(now)}`,
      `DTSTART;TZID=${TIME_ZONE}:${localDateTime(session.date, session.start)}`,
      `DTEND;TZID=${TIME_ZONE}:${localDateTime(session.date, end)}`,
      `SUMMARY:${escapeText(session.title)}`,
      `DESCRIPTION:${escapeText(`${CALENDAR_NAME}. The schedule is tentative; see ${url} for the latest.`)}`,
      ...(session.offsite ? [] : [`LOCATION:${escapeText(location)}`]),
      `URL:${url}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
