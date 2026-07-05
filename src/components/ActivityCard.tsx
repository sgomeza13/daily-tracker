import { Button, Card, Chip, Typography } from "heroui-native";
import type { JSX } from "react";
import { View } from "react-native";

import type { Activity } from "@/db";
import { describeActivity, type ActivityOverview } from "@/lib/overview";

type Props = { activity: Activity; overview: ActivityOverview; onStart: () => void };

/** Home-screen card: name, schedule, streak and today's status, with a Start/Again action. */
export function ActivityCard({ activity, overview, onStart }: Props): JSX.Element {
  const { streak, doneToday, dueToday } = overview;
  return (
    <Card className="gap-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Typography.Paragraph className="text-lg font-semibold">
            {activity.name}
          </Typography.Paragraph>
          <Typography.Paragraph className="text-sm text-muted">
            {describeActivity(activity)}
          </Typography.Paragraph>
        </View>
        {streak > 0 && (
          <Chip variant="soft" color="warning">
            <Chip.Label>🔥 {streak}</Chip.Label>
          </Chip>
        )}
      </View>

      <View className="flex-row items-center justify-between">
        <Chip variant="soft" color={doneToday ? "success" : dueToday ? "accent" : "default"}>
          <Chip.Label>
            {doneToday ? "✓ Done today" : dueToday ? "Due today" : "Not scheduled today"}
          </Chip.Label>
        </Chip>
        <Button size="sm" variant={doneToday ? "secondary" : "primary"} onPress={onStart}>
          {doneToday ? "Again" : "Start"}
        </Button>
      </View>
    </Card>
  );
}
