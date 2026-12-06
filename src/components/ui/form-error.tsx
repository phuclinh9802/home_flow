import { View } from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppText } from "./app-text";

type FormErrorProps = {
  message: string | null;
};

export function FormError({
  message,
}: FormErrorProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  if (!message) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        padding: spacing.md,
        borderWidth: 1,
        borderColor: colors.error,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        gap: spacing.xs,
      }}
    >
      <AppText variant="label" tone="error">
        Something went wrong
      </AppText>

      <AppText variant="caption" tone="error">
        {message}
      </AppText>
    </View>
  );
}
