import { describe, expect, it } from "vitest";
import {
  daysToCsv,
  describeDays,
  dueReminderDates,
  EVERY_DAY,
  isDue,
  parseDays,
  toISODate,
} from "./schedule";

// Reference weekdays in 2026 (month is 0-indexed in JS Date):
//   Mon 2026-01-05, Wed 2026-01-07, Fri 2026-01-09, Mon 2026-01-12
const MON = new Date(2026, 0, 5);
const MWF = [1, 3, 5];

describe("day csv helpers", () => {
  it("parses and normalizes, dropping junk", () => {
    expect(parseDays("1,3,5")).toEqual([1, 3, 5]);
    expect(parseDays("5, 1 ,7,3,abc")).toEqual([5, 1, 3]); // preserves order, drops 7 & abc
    expect(daysToCsv([5, 1, 3, 1])).toBe("1,3,5"); // sorted + deduped
  });

  it("describes days", () => {
    expect(describeDays(EVERY_DAY)).toBe("Every day");
    expect(describeDays("1,3,5")).toBe("Mon, Wed, Fri");
  });

  it("isDue matches weekday", () => {
    expect(isDue(MWF, MON)).toBe(true);
    expect(isDue(MWF, new Date(2026, 0, 6))).toBe(false); // Tue
    expect(toISODate(MON)).toBe("2026-01-05");
  });
});

describe("dueReminderDates", () => {
  it("returns due days in horizon, skipping completed", () => {
    // horizon 7 days from Mon 01-05 → due: 05, 07, 09, 12
    expect(dueReminderDates(MWF, [], MON, 7)).toEqual([
      "2026-01-05",
      "2026-01-07",
      "2026-01-09",
      "2026-01-12",
    ]);
    // today (05) already done → dropped
    expect(dueReminderDates(MWF, ["2026-01-05"], MON, 7)).toEqual([
      "2026-01-07",
      "2026-01-09",
      "2026-01-12",
    ]);
  });
});
