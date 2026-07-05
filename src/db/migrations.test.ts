// Runs the generated drizzle migrations against a real SQLite (node:sqlite)
// and checks the schema they produce. Catches broken SQL before it ships.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";

const DRIZZLE_DIR = join(import.meta.dirname, "../../drizzle");

function migrationStatements(): string[] {
  const journal = JSON.parse(readFileSync(join(DRIZZLE_DIR, "meta/_journal.json"), "utf8")) as {
    entries: { tag: string }[];
  };
  return journal.entries.flatMap((e) =>
    readFileSync(join(DRIZZLE_DIR, `${e.tag}.sql`), "utf8")
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

function freshDb(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  for (const stmt of migrationStatements()) db.exec(stmt);
  return db;
}

function names(db: DatabaseSync, type: "table" | "index"): string[] {
  return db
    .prepare("SELECT name FROM sqlite_master WHERE type = ?")
    .all(type)
    .map((r) => String((r as { name: string }).name));
}

describe("drizzle migrations", () => {
  it("creates the expected tables and index", () => {
    const db = freshDb();
    expect(names(db, "table")).toEqual(
      expect.arrayContaining(["activities", "sessions", "active_timers"])
    );
    expect(names(db, "index")).toContain("idx_sessions_activity");
  });

  it("is a no-op on a database that already has the schema (existing-install baseline)", () => {
    const db = freshDb();
    db.prepare(
      "INSERT INTO activities (name, target_seconds, days_of_week, reminder_time, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run("yoga", 900, "1,3,5", null, Date.now());
    for (const stmt of migrationStatements()) db.exec(stmt); // must not throw or wipe data
    const count = db.prepare("SELECT COUNT(*) AS n FROM activities").get() as { n: number };
    expect(count.n).toBe(1);
  });

  it("cascades session and timer deletes when an activity is removed", () => {
    const db = freshDb();
    db.prepare(
      "INSERT INTO activities (name, target_seconds, days_of_week, reminder_time, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run("yoga", 900, "1,3,5", null, Date.now());
    db.prepare(
      "INSERT INTO sessions (activity_id, started_at, ended_at, duration_seconds, completed) VALUES (1, 0, 1, 1, 1)"
    ).run();
    db.prepare(
      "INSERT INTO active_timers (activity_id, started_at, target_seconds, paused_accum_ms, paused_at) VALUES (1, 0, 900, 0, NULL)"
    ).run();

    db.prepare("DELETE FROM activities WHERE id = 1").run();

    const sessions = db.prepare("SELECT COUNT(*) AS n FROM sessions").get() as { n: number };
    const timers = db.prepare("SELECT COUNT(*) AS n FROM active_timers").get() as { n: number };
    expect(sessions.n).toBe(0);
    expect(timers.n).toBe(0);
  });
});
