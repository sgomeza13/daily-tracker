import { and, eq, sql } from "drizzle-orm";

import { getDb } from "./client";
import { activities, sessions, type Session } from "./schema";

export async function insertSession(s: Omit<Session, "id">): Promise<void> {
  const db = await getDb();
  await db.insert(sessions).values(s);
}

/** Distinct local dates (YYYY-MM-DD) on which this activity was completed. */
export async function getCompletionDates(activityId: number): Promise<string[]> {
  const db = await getDb();
  const localDate = sql<string>`date(${sessions.started_at} / 1000, 'unixepoch', 'localtime')`;
  const rows = await db
    .selectDistinct({ d: localDate })
    .from(sessions)
    .where(and(eq(sessions.activity_id, activityId), eq(sessions.completed, 1)))
    .orderBy(localDate);
  return rows.map((r) => r.d);
}

export type ActivityTotals = {
  activity_id: number;
  sessions: number;
  completed: number;
  total_seconds: number;
};

/** Aggregate session totals per activity, in one query. */
export async function getActivityTotals(): Promise<ActivityTotals[]> {
  const db = await getDb();
  return db
    .select({
      activity_id: activities.id,
      sessions: sql<number>`count(${sessions.id})`,
      completed: sql<number>`coalesce(sum(${sessions.completed}), 0)`,
      total_seconds: sql<number>`coalesce(sum(${sessions.duration_seconds}), 0)`,
    })
    .from(activities)
    .leftJoin(sessions, eq(sessions.activity_id, activities.id))
    .groupBy(activities.id);
}
