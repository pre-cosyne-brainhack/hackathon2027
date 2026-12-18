// @vitest-environment jsdom
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CALENDAR_NAME } from "../../src/lib/calendar";
import {
  CALENDAR_FILE_NAME,
  PRINT_CLASS,
  SCHEDULE_URL,
  VENUE_ADDRESS,
  initSchedule,
  readSchedule,
  sizeScheduleRows,
} from "../../src/ui/schedule";

const page = (): Document => new DOMParser().parseFromString(readIndexHtml(), "text/html");

/** jsdom's Blob has no text(); its FileReader does read one. */
const readBlob = (blob: Blob): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });

describe("readSchedule, on the real schedule", () => {
  const sessions = readSchedule(page());

  it("reads both days, in the page's order", () => {
    expect(new Set(sessions.map((session) => session.date))).toEqual(new Set(["2027-03-09", "2027-03-10"]));
    expect(sessions[0]).toEqual({
      date: "2027-03-09",
      start: "08:30",
      end: "09:00",
      title: "Breakfast and check-in",
      offsite: false,
    });
  });

  it("reads a split row as two sessions, naming the optional one so", () => {
    expect(sessions).toContainEqual(
      expect.objectContaining({ title: "Track your work: DataLad & the STAMPED principles" }),
    );
    const at1030 = sessions.filter((session) => session.date === "2027-03-09" && session.start === "10:30");
    expect(at1030.map((session) => session.title)).toEqual(["Hacking", "Optional: Getting started with TorchBrain"]);
  });

  it("gives every session a time, and marks the group dinner off-site with no end time", () => {
    for (const session of sessions) expect(session.start).toMatch(/^\d{2}:\d{2}$/);
    const dinner = sessions.find((session) => session.title.startsWith("Group dinner"));
    expect(dinner?.offsite).toBe(true);
    expect(dinner?.end).toBeUndefined();
  });

  it("lists the optional TorchBrain sessions, one on each day", () => {
    const optional = sessions.filter((session) => session.title.startsWith("Optional: "));
    expect(optional.map((session) => session.date)).toEqual(["2027-03-09", "2027-03-10"]);
  });
});

describe("readSchedule, on hand-built markup", () => {
  it("skips a row with no time, such as a note across the table", () => {
    const root = document.createElement("div");
    root.innerHTML = `
      <div class="day" data-date="2027-03-09">
        <table><tbody>
          <tr><td>To be announced</td><td colspan="2">Lightning talks</td></tr>
          <tr><td>12:30–13:30</td><td colspan="2">Lunch</td></tr>
        </tbody></table>
      </div>`;
    expect(readSchedule(root).map((session) => session.title)).toEqual(["Lunch"]);
  });

  it("leaves a cell's decorative parts, such as its emoji, out of the title", () => {
    const root = document.createElement("div");
    root.innerHTML = `
      <div class="day" data-date="2027-03-09">
        <table><tbody>
          <tr class="split">
            <td>10:30–11:30</td>
            <td><span aria-hidden="true">💻</span><strong>Hacking</strong></td>
            <td class="optional"><span aria-hidden="true">🎤</span><strong>Getting started</strong></td>
          </tr>
        </tbody></table>
      </div>`;
    expect(readSchedule(root).map((session) => session.title)).toEqual(["Hacking", "Optional: Getting started"]);
  });
});

describe("sizeScheduleRows", () => {
  it("gives each row with an end time its length in minutes, and leaves the rest alone", () => {
    const root = document.createElement("div");
    root.innerHTML = `
      <div class="day" data-date="2027-03-10">
        <table><tbody>
          <tr><td>09:00–09:15</td><td>Morning stand-up</td></tr>
          <tr><td>10:00–12:30</td><td>Hacking</td></tr>
          <tr><td>18:30</td><td>Group dinner</td></tr>
          <tr><td>To be announced</td><td>Lightning talks</td></tr>
        </tbody></table>
      </div>`;
    sizeScheduleRows(root);
    const minutes = Array.from(root.querySelectorAll("tr"), (row) => row.style.getPropertyValue("--minutes"));
    expect(minutes).toEqual(["15", "150", "", ""]);
  });
});

describe("initSchedule", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
    document.documentElement.classList.remove(PRINT_CLASS);
  });

  function build() {
    const doc = page();
    document.body.replaceChildren(document.importNode(doc.getElementById("schedule") as HTMLElement, true));
    const el = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
    const els = {
      schedule: el("schedule"),
      scheduleActions: el<HTMLDivElement>("schedule-actions"),
      schedulePrint: el<HTMLButtonElement>("schedule-print"),
      scheduleCalendar: el<HTMLButtonElement>("schedule-calendar"),
    };
    initSchedule(els);
    return els;
  }

  it("shows the buttons and sizes the rows", () => {
    const els = build();
    expect(els.scheduleActions.hidden).toBe(false);
    const rows = els.schedule.querySelectorAll<HTMLTableRowElement>(".day[data-date] tbody tr");
    expect(rows[0].style.getPropertyValue("--minutes")).toBe("30");
  });

  it("prints the schedule alone, and goes back to the whole page afterwards", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {
      expect(document.documentElement.classList.contains(PRINT_CLASS)).toBe(true);
    });
    const els = build();
    els.schedulePrint.click();
    expect(print).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event("afterprint"));
    expect(document.documentElement.classList.contains(PRINT_CLASS)).toBe(false);
  });

  it("downloads the calendar, built from the schedule", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    const blobs: Blob[] = [];
    const create = vi.fn((blob: Blob) => {
      blobs.push(blob);
      return "blob:calendar";
    });
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const clicked: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this);
    });

    const els = build();
    els.scheduleCalendar.click();

    expect(clicked).toHaveLength(1);
    expect(clicked[0].download).toBe(CALENDAR_FILE_NAME);
    expect(clicked[0].getAttribute("href")).toBe("blob:calendar");
    expect(clicked[0].isConnected).toBe(false);
    const calendar = await readBlob(blobs[0]);
    expect(blobs[0].type).toBe("text/calendar;charset=utf-8");
    expect(calendar.replace(/\r\n /g, "")).toContain(`X-WR-CALNAME:${CALENDAR_NAME}`);
    const events = calendar.split("BEGIN:VEVENT").length - 1;
    expect(events).toBe(readSchedule(els.schedule).length);
    expect(calendar.replace(/\r\n /g, "")).toContain(`URL:${SCHEDULE_URL}`);
    expect(calendar.replace(/\r\n /g, "")).toContain(VENUE_ADDRESS.replace(/,/g, "\\,"));

    expect(revoke).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(revoke).toHaveBeenCalledWith("blob:calendar");
    vi.useRealTimers();
  });
});
