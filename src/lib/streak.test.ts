import { describe, expect, it } from "vitest";
import { currentStreak } from "./streak";

const DAILY = [0, 1, 2, 3, 4, 5, 6];
const MWF = [1, 3, 5];
// Mon 2026-01-05, Wed 07, Fri 09, Sat 10, next Mon 12
const WED = new Date(2026, 0, 7);

describe("currentStreak", () => {
  it("counts consecutive daily completions", () => {
    expect(currentStreak(DAILY, ["2026-01-05", "2026-01-06", "2026-01-07"], WED)).toBe(3);
  });

  it("treats today-not-done as pending, not a break", () => {
    // today (Wed 07) not done, but Mon+Tue are → streak 2, not 0
    expect(currentStreak(DAILY, ["2026-01-05", "2026-01-06"], WED)).toBe(2);
  });

  it("breaks on a missed PAST due day", () => {
    // Wed done, Tue missed → only today counts
    expect(currentStreak(DAILY, ["2026-01-05", "2026-01-07"], WED)).toBe(1);
  });

  it("skips weekends for a Mon/Wed/Fri schedule", () => {
    // Mon 05, Wed 07, Fri 09, Mon 12 all done; today Mon 12 → 4 (weekend skipped)
    const done = ["2026-01-05", "2026-01-07", "2026-01-09", "2026-01-12"];
    expect(currentStreak(MWF, done, new Date(2026, 0, 12))).toBe(4);
  });

  it("a missed due weekday breaks even across a weekend", () => {
    // Missed Fri 09; today Sat 10 (not due). Fri was due & missed → streak 0.
    expect(currentStreak(MWF, ["2026-01-05", "2026-01-07"], new Date(2026, 0, 10))).toBe(0);
  });

  it("no completions → 0", () => {
    expect(currentStreak(DAILY, [], WED)).toBe(0);
  });
});
