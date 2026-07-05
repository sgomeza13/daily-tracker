import { isDue, startOfDay, toISODate } from "./schedule";

/**
 * Current streak = consecutive due days (walking back from today) that have a
 * completion. Non-due days are skipped (not streak-breakers), so a Mon/Wed/Fri
 * activity keeps its streak across the weekend. Today counts as "pending" — if
 * it's due but not yet done, the streak isn't broken, it just doesn't count yet.
 *
 * Pure: takes local YYYY-MM-DD completion dates + `today`, no DB/RN.
 */
export function currentStreak(
  daysOfWeek: number[],
  completedDates: Iterable<string>,
  today: Date
): number {
  const completed = new Set(completedDates);
  if (completed.size === 0 || daysOfWeek.length === 0) return 0;
  const earliest = [...completed].sort()[0];
  const todayISO = toISODate(startOfDay(today));

  let streak = 0;
  const d = startOfDay(today);
  while (toISODate(d) >= earliest) {
    if (isDue(daysOfWeek, d)) {
      const iso = toISODate(d);
      if (completed.has(iso)) streak++;
      else if (iso !== todayISO) break; // missed a past due day → streak ends
      // today due but not done → pending, no break
    }
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
