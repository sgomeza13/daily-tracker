import { router } from "expo-router";
import { Button } from "heroui-native";
import type { JSX } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActivityCard } from "@/components/ActivityCard";
import { EmptyState } from "@/components/EmptyState";
import { ScreenHeader } from "@/components/ScreenHeader";
import { getCompletionDates, listActivities, type Activity } from "@/db";
import { activityOverview, type ActivityOverview } from "@/lib/overview";
import { useFocusData } from "@/lib/use-focus-data";

type Row = { activity: Activity; overview: ActivityOverview };

// ponytail: N+1 query over a handful of activities — fine for a personal app.
async function loadRows(): Promise<Row[]> {
  const today = new Date();
  const activities = await listActivities();
  return Promise.all(
    activities.map(async (activity) => ({
      activity,
      overview: activityOverview(activity, await getCompletionDates(activity.id), today),
    }))
  );
}

export default function HomeScreen(): JSX.Element {
  const { data: rows, loaded } = useFocusData(loadRows);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Today"
        right={
          <>
            <Button size="sm" variant="ghost" onPress={() => router.push("/stats")}>
              Stats
            </Button>
            <Button size="sm" onPress={() => router.push("/activity/new")}>
              New
            </Button>
          </>
        }
      />

      <ScrollView>
        <View className="gap-3 px-5 pb-12">
          {loaded && rows?.length === 0 && (
            <EmptyState message="No activities yet. Tap “New” to add one." />
          )}
          {rows?.map(({ activity, overview }) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              overview={overview}
              onStart={() =>
                router.push({ pathname: "/activity/[id]", params: { id: String(activity.id) } })
              }
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
