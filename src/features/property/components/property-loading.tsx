import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Screen } from "@/components/ui/screen";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

export function PropertyLoading() {
  const { t } = useTranslation();
  const { colors, spacing } = useHomeFlowTheme();

  return (
    <Screen scrollable={false}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: spacing.lg,
        }}
      >
        <ActivityIndicator
          size="large"
          color={colors.primaryLight}
          accessibilityLabel={t("property.loading")}
        />

        <AppText variant="h2">HomeFlow</AppText>

        <AppText variant="body" tone="textSecondary">
          {t("property.loading")}
        </AppText>
      </View>
    </Screen>
  );
}
