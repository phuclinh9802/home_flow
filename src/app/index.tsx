
import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

export default function HomeScreen() {
  const { spacing } = useHomeFlowTheme();

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        {/* Header */}
        <View style={{ gap: spacing.xs }}>
          <AppText variant="label" tone="textSecondary">
            Welcome home
          </AppText>

          <AppText variant="h1">
            HomeFlow
          </AppText>

          <AppText variant="body" tone="textSecondary">
            Your home. Your finances.
          </AppText>
        </View>

        {/* Monthly summary */}
        <Card
          variant="primary"
          style={{
            padding: spacing.xl,
            gap: spacing.md,
          }}
        >
          <AppText variant="label" tone="onPrimaryMuted">
            Monthly net cash outflow
          </AppText>

          <AppText variant="display" tone="onPrimary">
            $0.00
          </AppText>

          <AppText variant="caption" tone="onPrimaryMuted">
            No transactions recorded yet
          </AppText>
        </Card>

        {/* Financial metrics */}
        <View
          style={{
            flexDirection: "row",
            gap: spacing.md,
          }}
        >
          <Card style={{ flex: 1, gap: spacing.sm }}>
            <AppText variant="caption" tone="textSecondary">
              Expenses
            </AppText>

            <AppText variant="h2">
              $0.00
            </AppText>
          </Card>

          <Card style={{ flex: 1, gap: spacing.sm }}>
            <AppText variant="caption" tone="textSecondary">
              Rental income
            </AppText>

            <AppText variant="h2">
              $0.00
            </AppText>
          </Card>
        </View>

        {/* Recent activity */}
        <View style={{ gap: spacing.md }}>
          <AppText variant="h3">
            Recent activity
          </AppText>

          <Card
            variant="outlined"
            style={{
              padding: spacing.xl,
              alignItems: "center",
            }}
          >
            <AppText variant="caption" tone="textSecondary">
              Your transactions will appear here.
            </AppText>
          </Card>
        </View>
      </View>
    </Screen>
  );
}
