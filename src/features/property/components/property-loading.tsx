import {
    ActivityIndicator,
    View,
} from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Screen } from "@/components/ui/screen";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

export function PropertyLoading() {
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
          accessibilityLabel="Loading your property"
        />

        <AppText variant="h2">
          HomeFlow
        </AppText>

        <AppText
          variant="body"
          tone="textSecondary"
        >
          Loading your property...
        </AppText>
      </View>
    </Screen>
  );
}
