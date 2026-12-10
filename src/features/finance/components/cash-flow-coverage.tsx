
import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";

import {
    toCents,
    type Money,
} from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type CashFlowCoverageProps = {
  cashInflow: Money;
  cashOutflow: Money;
};

export function CashFlowCoverage({
  cashInflow,
  cashOutflow,
}: CashFlowCoverageProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const inflow = toCents(cashInflow);
  const outflow = toCents(cashOutflow);

  if (outflow <= 0) {
    return null;
  }

  const coverage =
    (inflow / outflow) * 100;

  const progress = Math.min(
    100,
    Math.max(0, coverage),
  );

  return (
    <View
      style={{
        gap: spacing.md,
        backgroundColor:
          colors.surfaceSecondary,
        borderRadius: radius.lg,
        padding: spacing.lg,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <AppText
          variant="bodySmall"
          style={{ flex: 1 }}
        >
          Cash outflow coverage
        </AppText>

        <AppText
          variant="amount"
          tone="success"
        >
          {coverage.toFixed(1)}%
        </AppText>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Cash outflow coverage"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: progress,
          text: `${coverage.toFixed(1)} percent`,
        }}
        style={{
          height: 6,
          borderRadius: radius.full,
          backgroundColor: colors.border,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${progress}%`,
            backgroundColor: colors.success,
            borderRadius: radius.full,
          }}
        />
      </View>

      <AppText
        variant="caption"
        tone="textSecondary"
      >
        Portion of recorded cash outflow
        covered by recorded inflows.
      </AppText>
    </View>
  );
}
