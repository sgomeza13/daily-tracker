import { router } from "expo-router";
import { Button, Chip, Input, Switch, Typography } from "heroui-native";
import { useState, type JSX } from "react";
import { Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/BackButton";
import { Field } from "@/components/Field";
import { ScreenHeader } from "@/components/ScreenHeader";
import { createActivity } from "@/db";
import { validateActivityForm } from "@/lib/activity-form";
import { reconcile } from "@/lib/notifications";
import { WEEKDAY_LABELS } from "@/lib/schedule";

export default function NewActivityScreen(): JSX.Element {
  const [name, setName] = useState("");
  const [minutes, setMinutes] = useState("15");
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [remind, setRemind] = useState(false);
  const [time, setTime] = useState("20:00");
  const [saving, setSaving] = useState(false);

  function toggleDay(d: number): void {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  async function save(): Promise<void> {
    const result = validateActivityForm({ name, minutes, days, remind, time });
    if (!result.ok) return Alert.alert(result.title, result.message);

    setSaving(true);
    try {
      const id = await createActivity(result.input);
      void reconcile({ id, created_at: Date.now(), ...result.input });
      router.back();
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="New activity"
        left={<BackButton label="Cancel" />}
        right={
          <Button size="sm" onPress={save} isDisabled={saving}>
            Save
          </Button>
        }
      />

      <View className="gap-5 px-5">
        <Field label="Name">
          <Input value={name} onChangeText={setName} placeholder="e.g. Jumping Rope" />
        </Field>

        <Field label="Duration (minutes)">
          <Input
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="number-pad"
            placeholder="15"
          />
        </Field>

        <Field label="Days">
          <View className="flex-row justify-between">
            {WEEKDAY_LABELS.map((label, d) => {
              const on = days.includes(d);
              return (
                <Chip
                  key={d}
                  onPress={() => toggleDay(d)}
                  variant={on ? "primary" : "tertiary"}
                  color={on ? "accent" : "default"}
                >
                  <Chip.Label>{label[0]}</Chip.Label>
                </Chip>
              );
            })}
          </View>
        </Field>

        <View className="flex-row items-center justify-between">
          <Typography.Paragraph className="font-medium">Daily reminder</Typography.Paragraph>
          <Switch isSelected={remind} onSelectedChange={setRemind} />
        </View>

        {remind && (
          <Field label="Reminder time (HH:MM)">
            <Input
              value={time}
              onChangeText={setTime}
              placeholder="20:00"
              keyboardType="numbers-and-punctuation"
            />
          </Field>
        )}
      </View>
    </SafeAreaView>
  );
}
