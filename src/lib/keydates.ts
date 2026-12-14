/**
 * Key dates: estimates when each bursary opens next, based on its last confirmed window,
 * and builds calendar (.ics) reminders. Pure functions so they are easy to test.
 */
import type { ApplicationWindow, Scholarship } from "./types";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parse(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function withYear(iso: string, year: number): Date {
  const d = parse(iso);
  return new Date(Date.UTC(year, d.getUTCMonth(), d.getUTCDate()));
}

export type WindowState = "expected-soon" | "may-be-open" | "expected-later";

export interface ExpectedWindow {
  open: string; // YYYY-MM-DD (estimated)
  close: string; // YYYY-MM-DD (estimated)
  state: WindowState;
  /** true when the estimate is for the same dates as the last confirmed window (not a new announcement) */
  estimated: true;
}

/**
 * Estimates the next window by moving the last confirmed window forward to the year that has not yet
 * closed. If today falls inside that estimated window, it "may be open now".
 */
export function expectedWindow(w: ApplicationWindow, today: Date): ExpectedWindow {
  const lastOpen = parse(w.lastOpen);
  const lastClose = parse(w.lastClose);
  const spansYear = lastClose.getUTCFullYear() - lastOpen.getUTCFullYear();
  const t = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  let year = Math.max(today.getUTCFullYear() - 1, lastOpen.getUTCFullYear());
  for (;;) {
    const open = withYear(w.lastOpen, year);
    const close = withYear(w.lastClose, year + spansYear);
    if (close.getTime() >= t) {
      const state: WindowState =
        open.getTime() <= t ? "may-be-open" : open.getTime() - t <= 60 * 86_400_000 ? "expected-soon" : "expected-later";
      return { open: toISO(open), close: toISO(close), state, estimated: true };
    }
    year++;
  }
}

export interface KeyDate {
  scholarship: Scholarship;
  window: ExpectedWindow;
  month: number; // 0-11, month the window opens
}

/** Bursaries with a known window, ordered by when they are expected to open next. */
export function keyDates(scholarships: Scholarship[], today: Date): KeyDate[] {
  return scholarships
    .filter((s) => s.window && s.status !== "paused")
    .map((s) => {
      const w = expectedWindow(s.window!, today);
      return { scholarship: s, window: w, month: parse(w.open).getUTCMonth() };
    })
    .sort((a, b) => a.window.open.localeCompare(b.window.open));
}

// ---------------- Calendar (.ics) ----------------

function icsDate(iso: string): string {
  return iso.replace(/-/g, "");
}

function icsEscape(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

/** Fold long lines to 75 octets as required by the iCalendar spec. */
function fold(line: string): string {
  const parts: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    parts.push(rest.slice(0, 74));
    rest = " " + rest.slice(74);
  }
  parts.push(rest);
  return parts.join("\r\n");
}

function addDays(iso: string, days: number): string {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toISO(d);
}

/** Builds an all-day reminder event on the expected opening day, with an alert the day before. */
export function icsEvents(items: KeyDate[], stamp: Date): string {
  const dtstamp = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Khanya//Key dates//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const { scholarship: s, window: w } of items) {
    const description =
      `Expected to open around ${w.open} and close around ${w.close} (based on last year's dates — not yet confirmed). ` +
      `Check the official page: ${s.link}\n\nHow to apply: ${s.howToApply}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:khanya-${s.id}-${w.open}@khanya`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${icsDate(w.open)}`,
      `DTEND;VALUE=DATE:${icsDate(addDays(w.open, 1))}`,
      fold(`SUMMARY:${icsEscape(`Check: ${s.name} applications`)}`),
      fold(`DESCRIPTION:${icsEscape(description)}`),
      fold(`URL:${s.link}`),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-P1D",
      fold(`DESCRIPTION:${icsEscape(`${s.name} usually opens tomorrow`)}`),
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
