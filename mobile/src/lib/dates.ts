/**
 * Local-date helpers.
 *
 * performedAt is a calendar date (YYYY-MM-DD), not an instant. Everything here works
 * in local time so "today" and "this week" match the phone's clock — the API contract
 * says the week runs Monday 00:00 to Sunday 23:59 local time.
 */

export function toDateOnly(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse YYYY-MM-DD as a local date (new Date('2026-12-11') would be UTC midnight). */
export function fromDateOnly(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function todayDateOnly(): string {
  return toDateOnly(new Date());
}

/** Monday of the week that contains `date`, as YYYY-MM-DD. */
export function weekStartOf(date: Date = new Date()): string {
  const day = (date.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - day);
  return toDateOnly(monday);
}

/** "WEEK 52 · DEC 22 – 28" style eyebrow for the Home header. */
export function weekLabel(date: Date = new Date()): string {
  const start = fromDateOnly(weekStartOf(date));
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const isoWeek = isoWeekNumber(start);
  const month = start.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const monthEnd = end.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const range =
    month === monthEnd
      ? `${month} ${start.getDate()} – ${end.getDate()}`
      : `${month} ${start.getDate()} – ${monthEnd} ${end.getDate()}`;
  return `WEEK ${isoWeek} · ${range}`;
}

export function isoWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

/** "THU" and "11" for the date column of a session row. */
export function dayParts(value: string): { weekday: string; day: string } {
  const date = fromDateOnly(value);
  return {
    weekday: date.toLocaleString('en-US', { weekday: 'short' }).toUpperCase(),
    day: String(date.getDate()),
  };
}

/** 0-based index of a YYYY-MM-DD inside the eight weekly buckets (oldest first). */
export function weeksAgo(weekStart: string, now: Date = new Date()): number {
  const current = fromDateOnly(weekStartOf(now)).getTime();
  const then = fromDateOnly(weekStart).getTime();
  return Math.round((current - then) / (7 * 86_400_000));
}
