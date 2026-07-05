import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Typography } from "heroui-native";
import { useEffect, useRef, useState, type JSX } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/BackButton";
import {
  clearActiveTimer,
  getActiveTimer,
  getActivity,
  saveActiveTimer,
  type Activity,
} from "@/db";
import { completeSession } from "@/lib/complete-session";
import { describeActivity } from "@/lib/overview";
import { extend, formatClock, pause, resume, start, view, type TimerState } from "@/lib/timer";

const KEEP_AWAKE_TAG = "daily-tracker-timer";

export default function TimerScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const activityId = Number(id);

  const [activity, setActivity] = useState<Activity | null>(null);
  const [timer, setTimer] = useState<TimerState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);
  const [ready, setReady] = useState(false);
  const completingRef = useRef(false);

  // Load activity + restore any in-progress timer (survives app kill).
  useEffect(() => {
    let alive = true;
    void (async () => {
      const [a, t] = await Promise.all([getActivity(activityId), getActiveTimer(activityId)]);
      if (!alive) return;
      setActivity(a);
      setTimer(t);
      setNow(Date.now());
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, [activityId]);

  const v = timer ? view(timer, now) : null;
  const running = timer !== null && timer.pausedAt === null && !finished;

  // Re-render the display while running — timestamps remain the source of truth.
  useEffect(() => {
    if (!running) return;
    const iv = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(iv);
  }, [running]);

  // Keep the screen awake only while actively running.
  useEffect(() => {
    if (!running) return;
    void activateKeepAwakeAsync(KEEP_AWAKE_TAG);
    return () => {
      void deactivateKeepAwake(KEEP_AWAKE_TAG);
    };
  }, [running]);

  async function complete(hitTarget: boolean): Promise<void> {
    if (!timer || !activity || completingRef.current) return;
    completingRef.current = true;
    await completeSession(activity, timer, Date.now(), hitTarget);
    setFinished(true);
    setTimer(null);
  }

  // Auto-complete when the target is reached.
  useEffect(() => {
    if (v?.done && !finished && !completingRef.current) void complete(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v?.done]);

  async function persist(next: TimerState): Promise<void> {
    setTimer(next);
    setNow(Date.now());
    await saveActiveTimer(next);
  }

  async function onDiscard(): Promise<void> {
    if (activity) await clearActiveTimer(activity.id);
    router.back();
  }

  if (ready && !activity) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <Typography.Paragraph>Activity not found.</Typography.Paragraph>
        <Button className="mt-4" onPress={() => router.back()}>
          Back
        </Button>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-row items-center px-5 py-3">
        <BackButton />
      </View>

      <View className="flex-1 items-center justify-center gap-2 px-6">
        <Typography.Heading className="text-2xl font-bold">{activity?.name}</Typography.Heading>
        {activity && (
          <Typography.Paragraph className="text-muted">
            {describeActivity(activity)}
          </Typography.Paragraph>
        )}

        {finished ? (
          <Typography.Heading className="mt-10 text-4xl font-bold">✓ Completed!</Typography.Heading>
        ) : (
          <Typography.Heading className="mt-10 text-7xl font-bold">
            {formatClock(v ? v.remainingSec : (activity?.target_seconds ?? 0))}
          </Typography.Heading>
        )}
        {v && !finished && (
          <Typography.Paragraph className="text-muted">
            {formatClock(v.elapsedSec)} elapsed{v.running ? "" : " · paused"}
          </Typography.Paragraph>
        )}
      </View>

      <View className="gap-3 px-6 pb-4">
        {finished ? (
          <Button size="lg" onPress={() => router.back()}>
            Done
          </Button>
        ) : !timer ? (
          <Button
            size="lg"
            onPress={() => persist(start(activity!.id, activity!.target_seconds, Date.now()))}
          >
            Start
          </Button>
        ) : (
          <>
            <View className="flex-row gap-3">
              {v?.running ? (
                <Button
                  className="flex-1"
                  variant="secondary"
                  onPress={() => persist(pause(timer, Date.now()))}
                >
                  Pause
                </Button>
              ) : (
                <Button className="flex-1" onPress={() => persist(resume(timer, Date.now()))}>
                  Resume
                </Button>
              )}
              <Button
                className="flex-1"
                variant="secondary"
                onPress={() => persist(extend(timer, 60))}
              >
                +1 min
              </Button>
            </View>
            <Button variant="danger" onPress={() => complete(view(timer, Date.now()).done)}>
              Finish
            </Button>
            <Button variant="ghost" onPress={onDiscard}>
              Discard
            </Button>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
