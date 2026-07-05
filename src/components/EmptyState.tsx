import { Typography } from "heroui-native";
import type { JSX } from "react";

/** Centered dim message for empty lists. */
export function EmptyState({ message }: { message: string }): JSX.Element {
  return (
    <Typography.Paragraph className="mt-16 text-center text-muted">{message}</Typography.Paragraph>
  );
}
