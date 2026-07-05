import { router } from "expo-router";
import { Button } from "heroui-native";
import type { JSX } from "react";

/** Small ghost button that pops the current screen. */
export function BackButton({ label = "Back" }: { label?: string }): JSX.Element {
  return (
    <Button size="sm" variant="ghost" onPress={() => router.back()}>
      {label}
    </Button>
  );
}
