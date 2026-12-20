import type { ReactNode } from "react";

import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { FinancialMetric } from "@/components/ui/financial-metric";
import { Separator } from "@/components/ui/separator";
import { ZERO_MONEY } from "@/domain/value-objects/money";
import { useAnimatedFinancialTotals } from "@/features/finance/hooks/use-animated-financial-totals";
import { useFormatters } from "@/localization/formatting";

import { CashFlowCoverage } from "@/features/finance/components/cash-flow-coverage";

import type { FinancialDashboardState } from "@/features/finance/hooks/use-financial-dashboard";

import type { FinancialPeriodDashboardState } from "@/features/finance/hooks/use-financial-period-dashboard";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useTranslation } from "react-i18next";

type HomeFinancialOverviewProps = {
  state: FinancialDashboardState | FinancialPeriodDashboardState;
  month: string;
  onRetry: () => void;
  periodLabel?: string;
  footer?: ReactNode;
};

type MetricPlaceholderProps = {
  label: string;
  hero?: boolean;
  description?: string;
};

function MetricPlaceholder({
  label,
  hero = false,
  description,
}: MetricPlaceholderProps) {
  const { spacing } = useHomeFlowTheme();

  return (
    <View style={{ flex: hero ? undefined : 1, gap: spacing.xs }}>
      <AppText variant={hero ? "overline" : "caption"} tone="textSecondary">
        {label}
      </AppText>

      <AppText variant={hero ? "display" : "metric"} tone="textTertiary">
        {"\u2014"}
      </AppText>

      {description !== undefined ? (
        <AppText variant="bodySmall" tone="textSecondary">
          {description}
        </AppText>
      ) : null}
    </View>
  );
}

function CoveragePlaceholder() {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useHomeFlowTheme();

  return (
    <View
      style={{
        gap: spacing.sm,
        padding: spacing.lg,
        borderRadius: radius.card,
        backgroundColor: colors.surfaceSecondary,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: spacing.sm,
        }}
      >
        <AppText variant="bodySmall" tone="textSecondary" style={{ flex: 1 }}>
          {t("finance.coverage")}
        </AppText>

        <AppText variant="bodySmall" tone="textTertiary">
          {"\u2014"}
        </AppText>
      </View>

      <View
        style={{
          height: 6,
          borderRadius: radius.full,
          backgroundColor: colors.primarySoft,
        }}
      />

      <AppText variant="caption" tone="textSecondary">
        {t("finance.coverageDescription")}
      </AppText>
    </View>
  );
}

export function HomeFinancialOverview({
  state,
  month,
  onRetry,
  periodLabel,
  footer,
}: HomeFinancialOverviewProps) {
  const { t } = useTranslation();
  const { spacing } = useHomeFlowTheme();
  const { formatMonth, formatNumber } = useFormatters();

  const reportingLabel =
    periodLabel ??
    formatMonth(month, {
      month: "long",
    });

  const metricLabel = t("finance.reportingMetric", {
    period: reportingLabel,
    metric: t("finance.netCashOutflow"),
  });

  const summary = state.status === "ready" ? state.data.summary : null;

  const animatedTotals = useAnimatedFinancialTotals(
    summary?.totalCashInflow ?? ZERO_MONEY,
    summary?.totalCashOutflow ?? ZERO_MONEY,
    summary === null ? 0 : undefined,
  );

  if (state.status === "idle") {
    return null;
  }

  const count = summary?.transactionCount ?? 0;

  const description =
    summary === null
      ? state.status === "error"
        ? t("finance.recordsUnavailable")
        : t("finance.loadingRecords")
      : periodLabel !== undefined
        ? t("finance.recordedThisPeriod", {
            count,
            formattedCount: formatNumber(count),
          })
        : t("finance.recordedThisMonth", {
            count,
            formattedCount: formatNumber(count),
          });

  return (
    <View style={{ gap: spacing.lg }}>
      <View>
        {summary !== null ? (
          <FinancialMetric
            label={metricLabel}
            amount={animatedTotals.netCashOutflow}
            animated={false}
            size="hero"
            description={description}
          />
        ) : (
          <MetricPlaceholder
            label={metricLabel}
            hero
            description={description}
          />
        )}
      </View>

      <Separator />

      <View
        style={{
          flexDirection: "row",
          gap: spacing.lg,
        }}
      >
        {summary !== null ? (
          <FinancialMetric
            label={t("finance.cashInflow")}
            amount={animatedTotals.cashInflow}
            animated={false}
            tone="success"
            size="compact"
            style={{ flex: 1 }}
          />
        ) : (
          <MetricPlaceholder label={t("finance.cashInflow")} />
        )}

        <Separator orientation="vertical" />

        {summary !== null ? (
          <FinancialMetric
            label={t("finance.cashOutflow")}
            amount={animatedTotals.cashOutflow}
            animated={false}
            size="compact"
            style={{ flex: 1 }}
          />
        ) : (
          <MetricPlaceholder label={t("finance.cashOutflow")} />
        )}
      </View>

      <View>
        {summary !== null ? (
          <CashFlowCoverage
            cashInflow={animatedTotals.cashInflow}
            cashOutflow={animatedTotals.cashOutflow}
          />
        ) : (
          <CoveragePlaceholder />
        )}
      </View>

      <View>{footer}</View>

      {state.status === "error" ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="bodySmall" tone="error">
            {t("finance.recordsUnavailable")}
          </AppText>

          <AppButton
            label={t("common.retry")}
            variant="secondary"
            size="small"
            shape="pill"
            onPress={onRetry}
            style={{ alignSelf: "flex-start" }}
          />
        </View>
      ) : null}
    </View>
  );
}
