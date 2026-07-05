import { eq } from "drizzle-orm";

import type { TimerState } from "@/lib/timer";

import { getDb } from "./client";
import { active_timers } from "./schema";

function toRow(s: TimerState): typeof active_timers.$inferInsert {
  return {
    activity_id: s.activityId,
    started_at: s.startedAt,
    target_seconds: s.targetSeconds,
    paused_accum_ms: s.pausedAccumMs,
    paused_at: s.pausedAt,
  };
}

export async function getActiveTimer(activityId: number): Promise<TimerState | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(active_timers)
    .where(eq(active_timers.activity_id, activityId));
  const r = rows[0];
  if (!r) return null;
  return {
    activityId: r.activity_id,
    startedAt: r.started_at,
    targetSeconds: r.target_seconds,
    pausedAccumMs: r.paused_accum_ms,
    pausedAt: r.paused_at,
  };
}

export async function saveActiveTimer(s: TimerState): Promise<void> {
  const db = await getDb();
  const row = toRow(s);
  await db
    .insert(active_timers)
    .values(row)
    .onConflictDoUpdate({ target: active_timers.activity_id, set: row });
}

export async function clearActiveTimer(activityId: number): Promise<void> {
  const db = await getDb();
  await db.delete(active_timers).where(eq(active_timers.activity_id, activityId));
}
