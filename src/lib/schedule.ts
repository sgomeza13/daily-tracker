// Pure date / weekday scheduling helpers. No React Native imports — unit-testable.
// Weekday convention matches JS Date.getDay(): 0 = Sunday ... 6 = Saturday.

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const EVERY_DAY = "0,1,2,3,4,5,6";

export function parseDays(csv: string): number[] {
  return csv
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
}

export function daysToCsv(days: number[]): string {
  return [...new Set(days)].sort((a, b) => a - b).join(",");
}

/** Local YYYY-MM-DD — matches SQLite date(..., 'localtime') so string compare is safe. */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function isDue(daysOfWeek: number[], d: Date): boolean {
  return daysOfWeek.includes(d.getDay());
}

export function describeDays(csv: string): string {
  const days = parseDays(csv);
  if (daysToCsv(days) === EVERY_DAY) return "Every day";
  return days.map((n) => WEEKDAY_LABELS[n]).join(", ");
}

/**
 * Due dates (ISO strings) that still need a reminder: due weekdays within
 * [from, from+horizonDays] that aren't already completed. Today is included only
 * if it's due and not yet done. Pure so it can be unit-tested without notifications.
 */
export function dueReminderDates(
  daysOfWeek: number[],
  completedDates: Iterable<string>,
  from: Date,
  horizonDays: number
): string[] {
  const completed = new Set(completedDates);
  const out: string[] = [];
  const d = startOfDay(from);
  for (let i = 0; i <= horizonDays; i++) {
    const iso = toISODate(d);
    if (isDue(daysOfWeek, d) && !completed.has(iso)) out.push(iso);
    d.setDate(d.getDate() + 1);
  }
  return out;
}
