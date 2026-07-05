import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { getCompletionDates, listActivities, type Activity } from "@/db";
import { dueReminderDates, parseDays } from "./schedule";

const REMINDER_HORIZON_DAYS = 14;
const CHANNEL_ID = "reminders";

// Show reminders even if the app happens to be open. Local only — no push server.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Call once on app start: Android notification channel + reconcile everything. */
export async function initNotifications(): Promise<void> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await reconcileAll();
}

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function cancelForActivity(activityId: number): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content.data?.activityId === activityId)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

function reminderDateTime(iso: string, hhmm: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  const [h, min] = hhmm.split(":").map(Number);
  return new Date(y, m - 1, d, h, min, 0, 0);
}

/**
 * Cancel this activity's scheduled reminders, then re-schedule one-shot local
 * notifications for the next ~14 due days at reminder_time, skipping days already
 * completed. Idempotent — safe to call after every completion / edit / app-open.
 */
export async function reconcile(activity: Activity): Promise<void> {
  await cancelForActivity(activity.id);
  if (!activity.reminder_time) return;
  if (!(await ensurePermission())) return;

  const completed = await getCompletionDates(activity.id);
  const days = parseDays(activity.days_of_week);
  const dates = dueReminderDates(days, completed, new Date(), REMINDER_HORIZON_DAYS);
  const nowMs = Date.now();

  for (const iso of dates) {
    const when = reminderDateTime(iso, activity.reminder_time);
    if (when.getTime() <= nowMs) continue; // reminder time already passed for that day
    await Notifications.scheduleNotificationAsync({
      content: {
        title: activity.name,
        body: `Time for ${activity.name} — keep your streak going!`,
        data: { activityId: activity.id },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
    });
  }
}

export async function reconcileAll(): Promise<void> {
  const activities = await listActivities();
  await Promise.all(activities.map(reconcile));
}
