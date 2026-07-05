import { Card, Typography } from "heroui-native";
import type { JSX } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/BackButton";
import { EmptyState } from "@/components/EmptyState";
import { ScreenHeader } from "@/components/ScreenHeader";
import { getActivityTotals, getCompletionDates, listActivities } from "@/db";
import { activityOverview } from "@/lib/overview";
import { useFocusData } from "@/lib/use-focus-data";

type StatRow = {
  id: number;
  name: string;
  sessions: number;
  completed: number;
  totalSeconds: number;
  streak: number;
};

async function loadStats(): Promise<StatRow[]> {
  const [activities, totals] = await Promise.all([listActivities(), getActivityTotals()]);
  const byId = new Map(totals.map((t) => [t.activity_id, t]));
  const today = new Date();
  return Promise.all(
    activities.map(async (a) => {
      const t = byId.get(a.id);
      return {
        id: a.id,
        name: a.name,
        sessions: t?.sessions ?? 0,
        completed: t?.completed ?? 0,
        totalSeconds: t?.total_seconds ?? 0,
        streak: activityOverview(a, await getCompletionDates(a.id), today).streak,
      };
    })
  );
}

function formatDuration(sec: number): string {
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function Stat({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <View className="items-center">
      <Typography.Paragraph className="text-lg font-bold">{value}</Typography.Paragraph>
      <Typography.Paragraph className="text-xs text-muted">{label}</Typography.Paragraph>
    </View>
  );
}

export default function StatsScreen(): JSX.Element {
  const { data: rows, loaded } = useFocusData(loadStats);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Stats" right={<BackButton />} />

      <ScrollView>
        <View className="gap-3 px-5 pb-12">
          {loaded && rows?.length === 0 && <EmptyState message="No activities yet." />}
          {rows?.map((r) => (
            <Card key={r.id} className="gap-3">
              <Typography.Paragraph className="text-lg font-semibold">
                {r.name}
              </Typography.Paragraph>
              <View className="flex-row justify-between">
                <Stat label="Streak" value={`🔥 ${r.streak}`} />
                <Stat label="Completed" value={String(r.completed)} />
                <Stat label="Sessions" value={String(r.sessions)} />
                <Stat label="Total" value={formatDuration(r.totalSeconds)} />
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
