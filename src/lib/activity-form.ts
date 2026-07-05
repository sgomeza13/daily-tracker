import type { ActivityInput } from "@/db";

import { daysToCsv } from "./schedule";

const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/;

export type ActivityFormValues = {
  name: string;
  minutes: string;
  days: number[];
  remind: boolean;
  time: string;
};

export type ActivityFormResult =
  { ok: true; input: ActivityInput } | { ok: false; title: string; message: string };

/** Validates raw form values and builds the ActivityInput. Pure — UI just alerts on error. */
export function validateActivityForm(v: ActivityFormValues): ActivityFormResult {
  const name = v.name.trim();
  const mins = Number(v.minutes);
  if (!name) return { ok: false, title: "Name required", message: "Give the activity a name." };
  if (!Number.isFinite(mins) || mins <= 0)
    return { ok: false, title: "Invalid duration", message: "Minutes must be greater than 0." };
  if (v.days.length === 0)
    return { ok: false, title: "Pick days", message: "Select at least one day." };
  if (v.remind && !TIME_RE.test(v.time.trim()))
    return { ok: false, title: "Invalid time", message: "Use HH:MM, e.g. 20:00." };
  return {
    ok: true,
    input: {
      name,
      target_seconds: Math.round(mins * 60),
      days_of_week: daysToCsv(v.days),
      reminder_time: v.remind ? v.time.trim() : null,
    },
  };
}
