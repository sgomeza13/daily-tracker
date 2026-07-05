// Pure timer math. The source of truth is timestamps, so backgrounding / screen
// lock / app-switch cause zero drift — a ticking clock only re-renders the display.
// No React Native imports → unit-testable.

export type TimerState = {
  activityId: number;
  startedAt: number; // epoch ms
  targetSeconds: number;
  pausedAccumMs: number; // total time spent in completed pauses
  pausedAt: number | null; // epoch ms current pause began, or null if running
};

export type TimerView = {
  elapsedSec: number;
  remainingSec: number;
  done: boolean;
  running: boolean;
};

/** Active (non-paused) elapsed milliseconds. */
export function elapsedMs(s: TimerState, now: number): number {
  const upTo = s.pausedAt ?? now;
  return Math.max(0, upTo - s.startedAt - s.pausedAccumMs);
}

export function view(s: TimerState, now: number): TimerView {
  const elapsedSec = Math.floor(elapsedMs(s, now) / 1000);
  return {
    elapsedSec,
    remainingSec: Math.max(0, s.targetSeconds - elapsedSec),
    done: elapsedSec >= s.targetSeconds,
    running: s.pausedAt === null,
  };
}

export function start(activityId: number, targetSeconds: number, now: number): TimerState {
  return { activityId, startedAt: now, targetSeconds, pausedAccumMs: 0, pausedAt: null };
}

export function pause(s: TimerState, now: number): TimerState {
  return s.pausedAt === null ? { ...s, pausedAt: now } : s;
}

export function resume(s: TimerState, now: number): TimerState {
  if (s.pausedAt === null) return s;
  return { ...s, pausedAccumMs: s.pausedAccumMs + (now - s.pausedAt), pausedAt: null };
}

export function extend(s: TimerState, addSeconds: number): TimerState {
  return { ...s, targetSeconds: s.targetSeconds + addSeconds };
}

/** mm:ss (or h:mm:ss past an hour). */
export function formatClock(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
