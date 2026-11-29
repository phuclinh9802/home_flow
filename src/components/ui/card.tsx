
import type { ReactNode } from "react";
import {
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type CardProps = {
  children: ReactNode;
  variant?: "default" | "primary" | "outlined";
  style?: StyleProp<ViewStyle>;
};

export function Card({
  children,
  variant = "default",
  style,
}: CardProps) {
  const { colors, spacing, radius } = useHomeFlowTheme();

  const backgroundColor =
    variant === "primary"
      ? colors.primary
      : colors.surface;

  return (
    <View
      style={[
        {
          backgroundColor,
          borderRadius: radius.card,
          padding: spacing.lg,
          borderWidth: variant === "outlined" ? 1 : 0,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
