import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppText } from "./app-text";

type FormErrorProps = {
  message: string | null;
};

export function FormError({
  message,
}: FormErrorProps) {
  const { t } = useTranslation();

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
        {t("common.somethingWentWrong")}
      </AppText>

      <AppText variant="caption" tone="error">
        {message}
      </AppText>
    </View>
  );
}