import { ActivityIndicator, View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";

import { TransactionRow } from "@/features/finance/components/transaction-row";

import type { FinancialDashboardState } from "@/features/finance/hooks/use-financial-dashboard";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type HomeRecentActivityProps = {
  state: FinancialDashboardState;
  onOpenMoney: () => void;
  onOpenTransaction: (
    transactionId: string,
  ) => void;
};

export function HomeRecentActivity({
  state,
  onOpenMoney,
  onOpenTransaction,
}: HomeRecentActivityProps) {
  const { colors, spacing } = useHomeFlowTheme();

  if (state.status === "idle") {
    return null;
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader
        title="Recent activity"
        actionLabel="Money"
        onAction={onOpenMoney}
      />

      {state.status === "loading" ? (
        <View
          style={{
            paddingVertical: spacing.xl,
            alignItems: "center",
          }}
        >
          <ActivityIndicator color={colors.primaryLight} />
        </View>
      ) : state.status === "error" ? (
        <AppText
          variant="bodySmall"
          tone="textSecondary"
          style={{ paddingVertical: spacing.md }}
        >
          Recent activity is unavailable.
        </AppText>
      ) : state.data.recentTransactions.length === 0 ? (
        <EmptyState
          icon="list.bullet.rectangle"
          title="No transactions yet"
          description="Your recorded expenses, rental income and other payments for this month will appear here."
        />
      ) : (
        <View>
          {state.data.recentTransactions.map(
            (entry, index) => (
              <View key={entry.transaction.id}>
                {index > 0 ? <Separator /> : null}
                <TransactionRow
                  entry={entry}
                  onPress={() =>
                    onOpenTransaction(
                      entry.transaction.id,
                    )
                  }
                />
              </View>
            ),
          )}
        </View>
      )}
    </View>
  );
}
