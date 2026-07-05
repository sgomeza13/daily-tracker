import { desc, eq } from "drizzle-orm";

import { getDb } from "./client";
import { activities, type Activity, type ActivityInput } from "./schema";

export async function listActivities(): Promise<Activity[]> {
  const db = await getDb();
  return db.select().from(activities).orderBy(desc(activities.created_at));
}

export async function getActivity(id: number): Promise<Activity | null> {
  const db = await getDb();
  const rows = await db.select().from(activities).where(eq(activities.id, id));
  return rows[0] ?? null;
}

export async function createActivity(a: ActivityInput): Promise<number> {
  const db = await getDb();
  const [row] = await db
    .insert(activities)
    .values({ ...a, created_at: Date.now() })
    .returning({ id: activities.id });
  return row.id;
}

export async function updateActivity(id: number, a: ActivityInput): Promise<void> {
  const db = await getDb();
  await db.update(activities).set(a).where(eq(activities.id, id));
}

export async function deleteActivity(id: number): Promise<void> {
  const db = await getDb();
  await db.delete(activities).where(eq(activities.id, id));
}
