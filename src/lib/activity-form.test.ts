import { describe, expect, it } from "vitest";

import { validateActivityForm, type ActivityFormValues } from "./activity-form";

const valid: ActivityFormValues = {
  name: " Jumping Rope ",
  minutes: "15",
  days: [5, 1, 3],
  remind: true,
  time: "20:00",
};

describe("validateActivityForm", () => {
  it("builds a normalized ActivityInput from valid values", () => {
    expect(validateActivityForm(valid)).toEqual({
      ok: true,
      input: {
        name: "Jumping Rope",
        target_seconds: 900,
        days_of_week: "1,3,5",
        reminder_time: "20:00",
      },
    });
  });

  it("stores no reminder time when reminders are off", () => {
    const r = validateActivityForm({ ...valid, remind: false, time: "not a time" });
    expect(r.ok && r.input.reminder_time).toBeNull();
  });

  it.each([
    ["blank name", { ...valid, name: "  " }, "Name required"],
    ["zero minutes", { ...valid, minutes: "0" }, "Invalid duration"],
    ["non-numeric minutes", { ...valid, minutes: "abc" }, "Invalid duration"],
    ["no days", { ...valid, days: [] }, "Pick days"],
    ["bad time", { ...valid, time: "25:99" }, "Invalid time"],
  ])("rejects %s", (_label, values, title) => {
    const r = validateActivityForm(values);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.title).toBe(title);
  });
});
