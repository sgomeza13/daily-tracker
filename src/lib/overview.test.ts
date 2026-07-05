import { describe, expect, it } from "vitest";

import type { Activity } from "@/db";
import { activityOverview, describeActivity } from "./overview";

function activity(overrides: Partial<Activity> = {}): Activity {
  return {
    id: 1,
    name: "yoga",
    target_seconds: 900,
    days_of_week: "0,1,2,3,4,5,6",
    reminder_time: null,
    created_at: 0,
    ...overrides,
  };
}

// 2026-07-01 is a Wednesday (getDay() === 3).
const WED = new Date(2026, 6, 1, 12, 0);

describe("activityOverview", () => {
  it("reports done and due today with a running streak", () => {
    const o = activityOverview(activity(), ["2026-06-30", "2026-07-01"], WED);
    expect(o).toEqual({ streak: 2, doneToday: true, dueToday: true });
  });

  it("keeps today pending when due but not yet done", () => {
    const o = activityOverview(activity(), ["2026-06-30"], WED);
    expect(o).toEqual({ streak: 1, doneToday: false, dueToday: true });
  });

  it("marks non-scheduled days as not due", () => {
    const o = activityOverview(activity({ days_of_week: "1,5" }), [], WED);
    expect(o.dueToday).toBe(false);
    expect(o.streak).toBe(0);
  });
});

describe("describeActivity", () => {
  it("formats minutes and schedule", () => {
    expect(describeActivity(activity({ days_of_week: "1,3,5" }))).toBe("15 min · Mon, Wed, Fri");
    expect(describeActivity(activity())).toBe("15 min · Every day");
  });
});
