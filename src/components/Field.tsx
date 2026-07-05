import { Typography } from "heroui-native";
import type { JSX, ReactNode } from "react";
import { View } from "react-native";

/** Labeled form field: caption above whatever control it wraps. */
export function Field({ label, children }: { label: string; children: ReactNode }): JSX.Element {
  return (
    <View className="gap-2">
      <Typography.Paragraph className="font-medium">{label}</Typography.Paragraph>
      {children}
    </View>
  );
}
