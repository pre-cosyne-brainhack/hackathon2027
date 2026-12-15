// @vitest-environment jsdom
import { readIndexHtml } from "@brain-bbqs/test-utils/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PRINT_CLASS,
  SCHEDULE_URL,
  VENUE_ADDRESS,
  calendarFileName,
  initScheduleExport,
  readSchedule,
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
      track: "both",
      offsite: false,
    });
  });

  it("reads the shared DataLad and STAMPED session, and a split row as one session per track", () => {
    expect(sessions).toContainEqual(
      expect.objectContaining({ track: "both", title: "Track your work: DataLad & the STAMPED principles" }),
    );
    const at1045 = sessions.filter((session) => session.date === "2027-03-09" && session.start === "10:45");
    expect(at1045.map((session) => session.track)).toEqual(["a", "b"]);
  });

  it("gives every session a time, and marks the group dinner off-site with no end time", () => {
    for (const session of sessions) expect(session.start).toMatch(/^\d{2}:\d{2}$/);
    const dinner = sessions.find((session) => session.title.startsWith("Group dinner"));
    expect(dinner?.offsite).toBe(true);
    expect(dinner?.end).toBeUndefined();
  });

  it("finds as many Track A sessions as Track B ones", () => {
    const count = (track: string): number => sessions.filter((session) => session.track === track).length;
    expect(count("a")).toBeGreaterThan(0);
    expect(count("a")).toBe(count("b"));
  });
});

describe("readSchedule, on hand-built markup", () => {
  it("skips a row with no time, such as a note across the table", () => {
    const root = document.createElement("div");
    root.innerHTML = `
      <div class="day" data-date="2027-03-09">
        <table><tbody>
          <tr><td>To be announced</td><td colspan="2">Lightning talks</td></tr>
          <tr class="both"><td>12:30–13:30</td><td colspan="2">Lunch</td></tr>
        </tbody></table>
      </div>`;
    expect(readSchedule(root).map((session) => session.title)).toEqual(["Lunch"]);
  });
});

describe("initScheduleExport", () => {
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
      scheduleCalendars: [el<HTMLButtonElement>("schedule-calendar-a"), el<HTMLButtonElement>("schedule-calendar-b")],
    };
    initScheduleExport(els);
    return els;
  }

  it("shows the buttons", () => {
    const els = build();
    expect(els.scheduleActions.hidden).toBe(false);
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

  it.each(["a", "b"] as const)("downloads Track %s's calendar, built from the schedule", async (track) => {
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
    els.scheduleCalendars[track === "a" ? 0 : 1].click();

    expect(clicked).toHaveLength(1);
    expect(clicked[0].download).toBe(calendarFileName(track));
    expect(clicked[0].getAttribute("href")).toBe("blob:calendar");
    expect(clicked[0].isConnected).toBe(false);
    const calendar = await readBlob(blobs[0]);
    expect(blobs[0].type).toBe("text/calendar;charset=utf-8");
    expect(calendar).toContain(track === "a" ? "Track A (open hacking)" : "Track B (torch_brain training)");
    expect(calendar.replace(/\r\n /g, "")).toContain(`URL:${SCHEDULE_URL}`);
    expect(calendar.replace(/\r\n /g, "")).toContain(VENUE_ADDRESS.replace(/,/g, "\\,"));

    expect(revoke).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(revoke).toHaveBeenCalledWith("blob:calendar");
    vi.useRealTimers();
  });
});
