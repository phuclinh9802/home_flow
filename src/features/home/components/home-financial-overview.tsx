import type { ReactNode } from "react";

import { View } from "react-native";

import { ZERO_MONEY } from "@/domain/value-objects/money";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { FinancialMetric } from "@/components/ui/financial-metric";
import { Separator } from "@/components/ui/separator";
import { useAnimatedFinancialTotals } from "@/features/finance/hooks/use-animated-financial-totals";

import { CashFlowCoverage } from "@/features/finance/components/cash-flow-coverage";

import type { FinancialDashboardState } from "@/features/finance/hooks/use-financial-dashboard";

import type { FinancialPeriodDashboardState } from "@/features/finance/hooks/use-financial-period-dashboard";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type HomeFinancialOverviewProps = {
  state: FinancialDashboardState | FinancialPeriodDashboardState;
  month: string;
  onRetry: () => void;
  periodLabel?: string;
  footer?: ReactNode;
};

function formatMonth(month: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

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
          Cash outflow coverage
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
        Portion of recorded cash outflow covered by recorded inflows.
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
  const { spacing } = useHomeFlowTheme();

  const reportingLabel = periodLabel ?? formatMonth(month);

  const metricLabel = `${reportingLabel} · Net cash outflow`;

  const reportingScope =
    periodLabel !== undefined ? "this period" : "this month";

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
        ? "Financial records unavailable."
        : "Loading financial records..."
      : count === 0
        ? `No transactions recorded ${reportingScope}.`
        : `${count} recorded ${
            count === 1 ? "transaction" : "transactions"
          } ${reportingScope}.`;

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
            label="Cash inflow"
            amount={animatedTotals.cashInflow}
            animated={false}
            tone="success"
            size="compact"
            style={{ flex: 1 }}
          />
        ) : (
          <MetricPlaceholder label="Cash inflow" />
        )}

        <Separator orientation="vertical" />

        {summary !== null ? (
          <FinancialMetric
            label="Cash outflow"
            amount={animatedTotals.cashOutflow}
            animated={false}
            size="compact"
            style={{ flex: 1 }}
          />
        ) : (
          <MetricPlaceholder label="Cash outflow" />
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
            {state.message}
          </AppText>

          <AppButton
            label="Try again"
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
