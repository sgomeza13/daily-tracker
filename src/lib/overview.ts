import type { Activity } from "@/db";

import { describeDays, isDue, parseDays, startOfDay, toISODate } from "./schedule";
import { currentStreak } from "./streak";

export type ActivityOverview = { streak: number; doneToday: boolean; dueToday: boolean };

/** Streak / done-today / due-today snapshot for one activity. Pure — caller supplies the completion dates. */
export function activityOverview(
  activity: Activity,
  completedDates: readonly string[],
  today: Date
): ActivityOverview {
  const days = parseDays(activity.days_of_week);
  return {
    streak: currentStreak(days, completedDates, today),
    doneToday: completedDates.includes(toISODate(startOfDay(today))),
    dueToday: isDue(days, today),
  };
}

/** "15 min · Mon, Wed, Fri" */
export function describeActivity(activity: Activity): string {
  return `${Math.round(activity.target_seconds / 60)} min · ${describeDays(activity.days_of_week)}`;
}
