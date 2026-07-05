import { Typography } from "heroui-native";
import type { JSX, ReactNode } from "react";
import { View } from "react-native";

type Props = { title: string; left?: ReactNode; right?: ReactNode };

/**
 * Top bar for every screen. Without `left` the title renders as a big heading
 * (list screens); with `left` it renders as a compact centered title between
 * the two actions (form screens).
 */
export function ScreenHeader({ title, left, right }: Props): JSX.Element {
  return (
    <View className="flex-row items-center justify-between px-5 py-3">
      {left ? (
        <>
          {left}
          <Typography.Paragraph className="text-lg font-semibold">{title}</Typography.Paragraph>
        </>
      ) : (
        <Typography.Heading className="text-3xl font-bold">{title}</Typography.Heading>
      )}
      <View className="flex-row items-center gap-2">{right}</View>
    </View>
  );
}
