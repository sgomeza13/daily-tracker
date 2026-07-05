import { clearActiveTimer, insertSession, type Activity } from "@/db";

import { reconcile } from "./notifications";
import { view, type TimerState } from "./timer";

/** Persist a finished session, clear the running timer, and refresh reminders. */
export async function completeSession(
  activity: Activity,
  timer: TimerState,
  endedAt: number,
  hitTarget: boolean
): Promise<void> {
  await insertSession({
    activity_id: activity.id,
    started_at: timer.startedAt,
    ended_at: endedAt,
    duration_seconds: view(timer, endedAt).elapsedSec,
    completed: hitTarget ? 1 : 0,
  });
  await clearActiveTimer(activity.id);
  // Cancel today's reminder now the task is done (and reschedule future ones).
  void reconcile(activity);
}
