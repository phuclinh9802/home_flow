import { useTranslation } from "react-i18next";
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
  onOpenTransaction: (transactionId: string) => void;
};

export function HomeRecentActivity({
  state,
  onOpenMoney,
  onOpenTransaction,
}: HomeRecentActivityProps) {
  const { t } = useTranslation();
  const { colors, spacing } = useHomeFlowTheme();

  if (state.status === "idle") {
    return null;
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <SectionHeader
        title={t("home.recentActivity")}
        actionLabel={t("navigation.money")}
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
          {t("home.recentActivityUnavailable")}
        </AppText>
      ) : state.data.recentTransactions.length === 0 ? (
        <EmptyState
          icon="list.bullet.rectangle"
          title={t("home.noTransactions")}
          description={t("home.noTransactionsDescription")}
        />
      ) : (
        <View>
          {state.data.recentTransactions.map((entry, index) => (
            <View key={entry.transaction.id}>
              {index > 0 ? <Separator /> : null}
              <TransactionRow
                entry={entry}
                onPress={() => onOpenTransaction(entry.transaction.id)}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
