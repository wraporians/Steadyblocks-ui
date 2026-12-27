import type { ComponentSpec } from "./spec.js";

/** ISO calendar date `yyyy-mm-dd` (no timezone — a calendar day, not an instant). */
export type CalendarDate = string;
/** ISO month `yyyy-mm`. */
export type CalendarMonth = string;

export interface CalendarDay {
  date: CalendarDate;
  day: number;
  inMonth: boolean;
  weekday: number;
}

const pad = (n: number) => String(n).padStart(2, "0");
export function calendarDateString(year: number, month: number, day: number): CalendarDate {
  return `${year}-${pad(month)}-${pad(day)}`;
}
export function parseCalendarDate(value?: string | null): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const [, y, m, d] = match.map(Number) as unknown as [string, number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return { year: y, month: m, day: d };
}
export function isCalendarDate(value?: string | null): boolean {
  return parseCalendarDate(value) !== null;
}
/** Month (`yyyy-mm`) containing a date; falls back to the current month. */
export function calendarMonthOf(value?: string | null): CalendarMonth {
  const parsed = parseCalendarDate(value);
  if (parsed) return `${parsed.year}-${pad(parsed.month)}`;
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
}
export function addCalendarMonths(month: CalendarMonth, delta: number): CalendarMonth {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${pad(((total % 12) + 12) % 12 + 1)}`;
}
export function addCalendarDays(value: CalendarDate, delta: number): CalendarDate {
  const parsed = parseCalendarDate(value);
  if (!parsed) return value;
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + delta));
  return calendarDateString(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}
/**
 * Six-week (42-cell) grid for a month. `weekStartsOn` 0=Sunday, 1=Monday.
 * Leading/trailing days from adjacent months are included and flagged.
 */
export function calendarMonthGrid(month: CalendarMonth, weekStartsOn: 0 | 1 = 1): CalendarDay[][] {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const offset = ((first.getUTCDay() - weekStartsOn) % 7 + 7) % 7;
  const start = addCalendarDays(calendarDateString(y, m, 1), -offset);
  const weeks: CalendarDay[][] = [];
  for (let week = 0; week < 6; week += 1) {
    const row: CalendarDay[] = [];
    for (let dow = 0; dow < 7; dow += 1) {
      const date = addCalendarDays(start, week * 7 + dow);
      const parsed = parseCalendarDate(date)!;
      row.push({
        date, day: parsed.day, inMonth: parsed.month === m && parsed.year === y,
        weekday: new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay(),
      });
    }
    weeks.push(row);
  }
  return weeks;
}
// Intl.DateTimeFormat construction is comparatively expensive and
// calendarDateLabel runs once per day cell (~42x per Calendar render),
// so cache one formatter per locale/kind instead of rebuilding each call.
const formatterCache = new Map<string, Intl.DateTimeFormat>();
function cachedFormatter(
  kind: string, locale: string, options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${kind}:${locale}`;
  let format = formatterCache.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    formatterCache.set(key, format);
  }
  return format;
}
export function calendarWeekdayNames(weekStartsOn: 0 | 1 = 1, locale = "en"): string[] {
  const format = cachedFormatter("weekday", locale, { weekday: "short", timeZone: "UTC" });
  // 2024-01-07 was a Sunday.
  return Array.from({ length: 7 }, (_, i) =>
    format.format(new Date(Date.UTC(2024, 0, 7 + ((weekStartsOn + i) % 7)))));
}
export function calendarMonthLabel(month: CalendarMonth, locale = "en"): string {
  const [y, m] = month.split("-").map(Number);
  return cachedFormatter("month", locale, { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, 1)));
}
export function calendarDateLabel(value: CalendarDate, locale = "en"): string {
  const parsed = parseCalendarDate(value);
  if (!parsed) return value;
  return cachedFormatter("date", locale, {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)));
}
export interface CalendarConstraints {
  min?: CalendarDate;
  max?: CalendarDate;
  disabledDates?: readonly CalendarDate[];
}
export function isCalendarDateDisabled(value: CalendarDate, constraints: CalendarConstraints = {}): boolean {
  if (constraints.min && value < constraints.min) return true;
  if (constraints.max && value > constraints.max) return true;
  return Boolean(constraints.disabledDates?.includes(value));
}
/** Grid keyboard model: arrows move a day/week, Home/End week ends, PageUp/Down month (Shift: year). */
export function calendarKeyboardTarget(
  value: CalendarDate, key: string, shiftKey = false, weekStartsOn: 0 | 1 = 1,
): CalendarDate | null {
  const parsed = parseCalendarDate(value);
  if (!parsed) return null;
  switch (key) {
    case "ArrowLeft": return addCalendarDays(value, -1);
    case "ArrowRight": return addCalendarDays(value, 1);
    case "ArrowUp": return addCalendarDays(value, -7);
    case "ArrowDown": return addCalendarDays(value, 7);
    case "Home": {
      const dow = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay();
      return addCalendarDays(value, -(((dow - weekStartsOn) % 7 + 7) % 7));
    }
    case "End": {
      const dow = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay();
      return addCalendarDays(value, 6 - (((dow - weekStartsOn) % 7 + 7) % 7));
    }
    case "PageUp": case "PageDown": {
      const delta = (key === "PageDown" ? 1 : -1) * (shiftKey ? 12 : 1);
      const month = addCalendarMonths(calendarMonthOf(value), delta);
      const [y, m] = month.split("-").map(Number);
      const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
      return calendarDateString(y, m, Math.min(parsed.day, lastDay));
    }
    default: return null;
  }
}

export const calendarSpec: ComponentSpec = {
  name: "calendar",
  states: ["default", "selected", "today", "outside-month", "disabled", "focus-visible"],
  aria: {
    role: "role=grid labelled by the visible month heading, role=row rows, role=columnheader weekday names, role=gridcell per day with aria-selected on the chosen date",
    day: "each day is a real button labelled with the full date (weekday, day, month, year); roving tabindex keeps one Tab stop for the whole grid",
    today: "today carries aria-current=date plus a visible ring — never colour alone",
    disabled: "dates before min, after max or in disabledDates are disabled buttons, skipped by selection",
    navigation: "previous/next month are real buttons labelled Previous month / Next month; the month heading announces politely (aria-live) when it changes",
  },
  keyboard: [
    "Tab reaches the selected (or first) day once; arrows move by day/week, Home/End jump to week start/end",
    "PageUp/PageDown move a month, Shift+PageUp/PageDown a year; moving past the edge changes the visible month and focus follows",
    "Enter or Space selects the focused date",
  ],
  agentRules: [
    'Import from the framework package root: import { Calendar } from "@wrapcraft/react" (or "@wrapcraft/vue", "@wrapcraft/react-native").',
    "Dates are ISO yyyy-mm-dd strings (a calendar day, not a timestamp): value/defaultValue + onValueChange (React, React Native) or v-model (Vue); month/defaultMonth + onMonthChange control the visible month.",
    "Pass min/max/disabledDates for unavailable days and label naming what is being picked; weekStartsOn 0 (Sunday) or 1 (Monday, default), locale for month/weekday names.",
    "Pair with a text input or summary showing the chosen date in words; Calendar alone is a picker, not a form field with an error state.",
    "React Native: day Pressables (>=44dp) with selected/disabled state and full-date labels; previous/next month Pressables; no grid keyboard model on native.",
    "Style only through semantic tokens (--wc-surface-raised, --wc-text, --wc-accent, --wc-focus); never hard-code colours.",
  ],
};

export function calendarClassName(extra?: string): string {
  return ["wc-calendar", extra].filter(Boolean).join(" ");
}
export function calendarDayClassName(extra?: string): string {
  return ["wc-calendar__day", extra].filter(Boolean).join(" ");
}
