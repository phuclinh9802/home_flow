
import { ActivityIndicator, View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { FinancialMetric } from "@/components/ui/financial-metric";
import { Separator } from "@/components/ui/separator";

import { CashFlowCoverage } from "@/features/finance/components/cash-flow-coverage";
import type { FinancialDashboardState } from "@/features/finance/hooks/use-financial-dashboard";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type HomeFinancialOverviewProps = {
  state: FinancialDashboardState;
  month: string;
  onRetry: () => void;
};

function formatMonth(month: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

export function HomeFinancialOverview({
  state,
  month,
  onRetry,
}: HomeFinancialOverviewProps) {
  const { colors, spacing } = useHomeFlowTheme();

  const monthLabel = formatMonth(month);

  if (state.status === "idle") {
    return null;
  }

  if (state.status === "loading") {
    return (
      <View style={{ gap: spacing.md, minHeight: 140 }}>
        <AppText variant="overline" tone="textSecondary">
          {monthLabel} · Net cash outflow
        </AppText>

        <ActivityIndicator color={colors.primaryLight} />

        <AppText variant="bodySmall" tone="textSecondary">
          Loading financial records...
        </AppText>
      </View>
    );
  }

  if (state.status === "error") {
    return (
      <View style={{ gap: spacing.md }}>
        <AppText variant="overline" tone="textSecondary">
          {monthLabel} · Net cash outflow
        </AppText>

        <AppText variant="display">
          {"\u2014"}
        </AppText>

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
    );
  }

  const { summary } = state.data;
  const count = summary.transactionCount;

  const description =
    count === 0
      ? "No transactions recorded this month."
      : `${count} recorded ${
          count === 1 ? "transaction" : "transactions"
        } this month.`;

  return (
    <View style={{ gap: spacing.lg }}>
      <FinancialMetric
        label={`${monthLabel} · Net cash outflow`}
        amount={summary.netCashOutflow}
        size="hero"
        description={description}
      />

      <Separator />

      <View
        style={{
          flexDirection: "row",
          gap: spacing.lg,
        }}
      >
        <FinancialMetric
          label="Cash inflow"
          amount={summary.totalCashInflow}
          tone="success"
          size="compact"
          style={{ flex: 1 }}
        />

        <Separator orientation="vertical" />

        <FinancialMetric
          label="Cash outflow"
          amount={summary.totalCashOutflow}
          size="compact"
          style={{ flex: 1 }}
        />
      </View>

      <CashFlowCoverage
        cashInflow={summary.totalCashInflow}
        cashOutflow={summary.totalCashOutflow}
      />
    </View>
  );
}
