import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";

import { toCents, type Money } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type CashFlowCoverageProps = {
  cashInflow: Money;
  cashOutflow: Money;
};

export function CashFlowCoverage({
  cashInflow,
  cashOutflow,
}: CashFlowCoverageProps) {
  const { colors, spacing, radius } = useHomeFlowTheme();

  const inflow = toCents(cashInflow);
  const outflow = toCents(cashOutflow);

  const hasOutflow = outflow > 0;

  const coverage = hasOutflow ? (inflow / outflow) * 100 : 0;

  const progress = Math.min(100, Math.max(0, coverage));

  return (
    <View
      style={{
        gap: spacing.md,
        backgroundColor: colors.surfaceSecondary,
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
        <AppText variant="bodySmall" style={{ flex: 1 }}>
          Cash outflow coverage
        </AppText>

        <AppText variant="amount" tone="success">
          {hasOutflow ? `${coverage.toFixed(1)}%` : "\u2014"}
        </AppText>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Cash outflow coverage"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: progress,
          text: hasOutflow
            ? `${coverage.toFixed(1)} percent`
            : "No recorded cash outflow",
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

      <AppText variant="caption" tone="textSecondary">
        {hasOutflow
          ? "Portion of recorded cash outflow covered by recorded inflows."
          : "No recorded cash outflow for this period."}
      </AppText>
    </View>
  );
}
