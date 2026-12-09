
import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { FinancialMetric } from "@/components/ui/financial-metric";
import { Separator } from "@/components/ui/separator";

import type { Money } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type HomeFinancialOverviewProps = {
  monthLabel: string;
  netCashOutflow: Money;
  cashInflow: Money;
  cashOutflow: Money;
  transactionCount: number;
};

export function HomeFinancialOverview({
  monthLabel,
  netCashOutflow,
  cashInflow,
  cashOutflow,
  transactionCount,
}: HomeFinancialOverviewProps) {
  const { spacing } = useHomeFlowTheme();

  const hasTransactions = transactionCount > 0;

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ gap: spacing.sm }}>
        <FinancialMetric
          label={`${monthLabel} · Net cash outflow`}
          amount={netCashOutflow}
          size="hero"
        />

        <AppText
          variant="bodySmall"
          tone="textSecondary"
        >
          {hasTransactions
            ? `${transactionCount} recorded ${
                transactionCount === 1
                  ? "transaction"
                  : "transactions"
              }`
            : "Your financial journey starts here."}
        </AppText>
      </View>

      <Separator />

      <View
        style={{
          flexDirection: "row",
          gap: spacing.lg,
        }}
      >
        <FinancialMetric
          label="Cash inflow"
          amount={cashInflow}
          tone="success"
          style={{ flex: 1 }}
        />

        <Separator orientation="vertical" />

        <FinancialMetric
          label="Cash outflow"
          amount={cashOutflow}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}
