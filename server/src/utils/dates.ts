/**
 * Date helpers. `performed_at` is a local calendar date (`YYYY-MM-DD`) and weeks start on Monday,
 * as decided in docs/product-spec.md §4.
 */
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isDateOnly(value: string): boolean {
  if (!DATE_ONLY.test(value)) return false;
  const parsed = parseDateOnly(value);
  return toDateOnly(parsed) === value;
}

export function parseDateOnly(value: string): Date {
  const match = DATE_ONLY.exec(value);
  if (!match) throw new Error(`Invalid date: ${value}`);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function today(): string {
  return toDateOnly(new Date());
}

/** Monday 00:00 local time of the week containing `date`. */
export function startOfWeek(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - daysSinceMonday);
  return start;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** `YYYY-MM-DD` of the Monday of the week containing `date` (defaults to today). */
export function weekStartOf(date: Date = new Date()): string {
  return toDateOnly(startOfWeek(date));
}

/** The `count` most recent week starts, oldest first, ending with the current week. */
export function lastWeekStarts(count: number, from: Date = new Date()): string[] {
  const current = startOfWeek(from);
  const weeks: string[] = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    weeks.push(toDateOnly(addDays(current, -7 * index)));
  }
  return weeks;
}
