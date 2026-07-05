import { describe, expect, it } from "vitest";
import { extend, formatClock, pause, resume, start, view } from "./timer";

const T = 1_700_000_000_000;

describe("timer math", () => {
  it("starts at zero, counts up, reports remaining", () => {
    const s = start(1, 60, T);
    expect(view(s, T)).toMatchObject({
      elapsedSec: 0,
      remainingSec: 60,
      done: false,
      running: true,
    });
    expect(view(s, T + 5_000).elapsedSec).toBe(5);
    expect(view(s, T + 5_000).remainingSec).toBe(55);
  });

  it("freezes elapsed while paused, excludes paused time after resume", () => {
    const s = start(1, 60, T);
    const p = pause(s, T + 5_000); // 5s elapsed, then paused
    expect(view(p, T + 20_000).elapsedSec).toBe(5); // frozen during 15s pause
    expect(view(p, T + 20_000).running).toBe(false);
    const r = resume(p, T + 20_000); // 15s of pause discarded
    expect(view(r, T + 25_000).elapsedSec).toBe(10); // 5s before + 5s after
    expect(view(r, T + 25_000).running).toBe(true);
  });

  it("extend adds to the target", () => {
    const r = start(1, 60, T);
    expect(view(extend(r, 30), T + 10_000).remainingSec).toBe(80);
  });

  it("done once elapsed reaches target", () => {
    const s = start(1, 10, T);
    expect(view(s, T + 11_000)).toMatchObject({ done: true, remainingSec: 0 });
  });

  it("double-pause is a no-op (keeps first pause point)", () => {
    const s = start(1, 60, T);
    const p1 = pause(s, T + 5_000);
    const p2 = pause(p1, T + 9_000);
    expect(p2.pausedAt).toBe(T + 5_000);
  });

  it("formatClock", () => {
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(3661)).toBe("1:01:01");
  });
});
