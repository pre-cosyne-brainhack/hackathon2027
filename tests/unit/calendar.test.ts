import { describe, expect, it } from "vitest";
import {
  DEFAULT_MINUTES,
  type Session,
  addMinutes,
  buildCalendar,
  escapeText,
  foldLine,
  sessionsFor,
} from "../../src/lib/calendar";

const SESSIONS: Session[] = [
  { date: "2027-03-09", start: "08:30", end: "09:00", title: "Breakfast, coffee; check-in", track: "both" },
  { date: "2027-03-09", start: "10:45", end: "12:30", title: "Hacking", track: "a" },
  { date: "2027-03-09", start: "10:45", end: "12:30", title: "torch_brain I", track: "b" },
  { date: "2027-03-09", start: "18:30", title: "Group dinner", track: "both", offsite: true },
];

const OPTIONS = {
  location: "Mila, 6666 Rue Saint-Urbain",
  url: "https://example.org/#schedule",
  now: new Date("2026-12-15T12:00:00Z"),
};

const events = (calendar: string): string[] => calendar.split("BEGIN:VEVENT").slice(1);
/** The calendar with its folded lines joined back up, for asserting on whole properties. */
const unfold = (calendar: string): string => calendar.replace(/\r\n /g, "");

describe("escapeText", () => {
  it("escapes what iCalendar text reserves", () => {
    expect(escapeText("a, b; c\\d\ne")).toBe("a\\, b\\; c\\\\d\\ne");
  });
});

describe("foldLine", () => {
  it("leaves a short line alone", () => {
    expect(foldLine("SUMMARY:Lunch")).toBe("SUMMARY:Lunch");
  });

  it("folds a long line into lines of at most 75 octets, each continuation starting with a space", () => {
    const line = `DESCRIPTION:${"é".repeat(100)}`;
    const folded = foldLine(line).split("\r\n");
    expect(folded.length).toBeGreaterThan(1);
    for (const part of folded) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(folded.slice(1).every((part) => part.startsWith(" "))).toBe(true);
    expect(folded.join("").replace(/ (?=é)/g, "")).toBe(line);
  });
});

describe("addMinutes", () => {
  it.each([
    ["18:30", 60, "19:30"],
    ["09:45", 30, "10:15"],
    ["08:05", 0, "08:05"],
  ])("moves %s on by %d minutes to %s", (time, minutes, expected) => {
    expect(addMinutes(time, minutes)).toBe(expected);
  });
});

describe("sessionsFor", () => {
  it.each([
    ["a", ["Breakfast, coffee; check-in", "Hacking", "Group dinner"]],
    ["b", ["Breakfast, coffee; check-in", "torch_brain I", "Group dinner"]],
  ] as const)("keeps the shared sessions and Track %s's own", (track, titles) => {
    expect(sessionsFor(SESSIONS, track).map((session) => session.title)).toEqual(titles);
  });
});

describe("buildCalendar", () => {
  const calendar = buildCalendar(SESSIONS, { ...OPTIONS, track: "a" });

  it("is a calendar of the track's sessions, in CRLF lines", () => {
    expect(calendar.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(calendar.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(calendar.replace(/\r\n/g, "")).not.toContain("\n");
    expect(events(calendar)).toHaveLength(3);
    expect(unfold(calendar)).toContain("X-WR-CALNAME:Pre-COSYNE Brainhack 2027 · Track A (open hacking)");
  });

  it("carries Montréal's time zone and gives every time in it", () => {
    expect(calendar).toContain("BEGIN:VTIMEZONE\r\nTZID:America/Toronto\r\n");
    expect(calendar).toContain("RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU");
    expect(events(calendar)[0]).toContain("DTSTART;TZID=America/Toronto:20270309T083000\r\n");
    expect(events(calendar)[0]).toContain("DTEND;TZID=America/Toronto:20270309T090000\r\n");
  });

  it("escapes titles, stamps the file and links every event to the schedule", () => {
    const first = unfold(events(calendar)[0]);
    expect(first).toContain("SUMMARY:Breakfast\\, coffee\\; check-in\r\n");
    expect(first).toContain("DTSTAMP:20261215T120000Z\r\n");
    expect(first).toContain("URL:https://example.org/#schedule\r\n");
    expect(first).toContain("LOCATION:Mila\\, 6666 Rue Saint-Urbain\r\n");
    expect(first).toContain("both tracks");
    expect(unfold(events(calendar)[1])).toContain("Track A (open hacking)");
  });

  it(`gives a session with no end time ${DEFAULT_MINUTES} minutes, and an off-site one no location`, () => {
    const dinner = events(calendar)[2];
    expect(dinner).toContain("DTEND;TZID=America/Toronto:20270309T193000\r\n");
    expect(dinner).not.toContain("LOCATION:");
  });

  it("gives every event its own identifier, stable across builds", () => {
    const uids = events(calendar).map((event) => /UID:(.*)\r\n/.exec(unfold(event))?.[1]);
    expect(new Set(uids).size).toBe(uids.length);
    const later = buildCalendar(SESSIONS, { ...OPTIONS, track: "a", now: new Date("2027-01-01T00:00:00Z") });
    expect(events(later).map((event) => /UID:(.*)\r\n/.exec(unfold(event))?.[1])).toEqual(uids);
  });
});
