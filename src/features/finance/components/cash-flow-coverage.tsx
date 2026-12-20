import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { toCents, type Money } from "@/domain/value-objects/money";
import { useFormatters } from "@/localization/formatting";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type CashFlowCoverageProps = {
  cashInflow: Money;
  cashOutflow: Money;
};

export function CashFlowCoverage({
  cashInflow,
  cashOutflow,
}: CashFlowCoverageProps) {
  const { t } = useTranslation();
  const { formatPercentage, formatNumber } = useFormatters();
  const { colors, spacing, radius } = useHomeFlowTheme();

  const inflow = toCents(cashInflow);
  const outflow = toCents(cashOutflow);

  const hasOutflow = outflow > 0;

  const coverageRatio = hasOutflow ? inflow / outflow : 0;

  const coverage = coverageRatio * 100;

  const progress = Math.min(100, Math.max(0, coverage));

  const coverageLabel = hasOutflow ? formatPercentage(coverageRatio) : "\u2014";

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
          {t("finance.coverage")}
        </AppText>

        <AppText variant="amount" tone="success">
          {coverageLabel}
        </AppText>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityLabel={t("finance.coverage")}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: progress,
          text: hasOutflow
            ? t("finance.coveragePercent", {
                value: formatNumber(coverage, {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                }),
              })
            : t("finance.noRecordedCashOutflow"),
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
          ? t("finance.coverageDescription")
          : t("finance.noRecordedCashOutflowForPeriod")}
      </AppText>
    </View>
  );
}
