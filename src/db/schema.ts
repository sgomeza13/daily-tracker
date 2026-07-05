// Drizzle schema — the single source of truth for the database structure.
// Column keys are snake_case on purpose: they match the existing on-device
// tables, so the inferred types are shape-identical to the pre-drizzle ones.
// Schema changes: edit here, then `pnpm db:generate` writes a new migration.
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const activities = sqliteTable("activities", {
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  target_seconds: integer().notNull(),
  days_of_week: text().notNull(), // CSV of weekday nums 0-6, e.g. "1,3,5"
  reminder_time: text(), // "HH:MM" local, or null for no reminder
  created_at: integer().notNull(), // epoch ms
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    activity_id: integer()
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    started_at: integer().notNull(), // epoch ms
    ended_at: integer().notNull(), // epoch ms
    duration_seconds: integer().notNull(), // actual active time
    completed: integer().notNull(), // 1 = hit target, 0 = finished early
  },
  (t) => [index("idx_sessions_activity").on(t.activity_id)]
);

export const active_timers = sqliteTable("active_timers", {
  activity_id: integer()
    .primaryKey()
    .references(() => activities.id, { onDelete: "cascade" }),
  started_at: integer().notNull(),
  target_seconds: integer().notNull(),
  paused_accum_ms: integer().notNull(),
  paused_at: integer(),
});

export type Activity = typeof activities.$inferSelect;
export type ActivityInput = Omit<Activity, "id" | "created_at">;
export type Session = typeof sessions.$inferSelect;
