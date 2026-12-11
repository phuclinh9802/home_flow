import { View } from "react-native";

import type {
    DashboardTransaction,
} from "@/application/services/financial-dashboard.service";

import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import {
    useTransactionHistory,
} from "../hooks/use-transaction-history";

import {
    TransactionDateGroup,
} from "./transaction-date-group";

import {
    TransactionHistoryFilters,
} from "./transaction-history-filters";

type TransactionHistoryProps = {
  entries: readonly DashboardTransaction[];
  onOpenTransaction: (
    transactionId: string,
  ) => void;
  onAddTransaction: () => void;
};

export function TransactionHistory({
  entries,
  onOpenTransaction,
  onAddTransaction,
}: TransactionHistoryProps) {
  const { spacing } = useHomeFlowTheme();

  const history = useTransactionHistory(entries);

  return (
    <View style={{ gap: spacing.lg }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.md,
        }}
      >
        <AppText
          variant="h3"
          accessibilityRole="header"
          style={{ flex: 1 }}
        >
          Transactions
        </AppText>

        <AppText
          variant="caption"
          tone="textSecondary"
        >
          This month
        </AppText>
      </View>

      {history.totalCount === 0 ? (
        <EmptyState
          icon="wallet.pass"
          title="No transactions yet"
          description={
            "Record your first transaction to " +
            "start tracking your home's finances."
          }
          actionLabel="Add transaction"
          onAction={onAddTransaction}
        />
      ) : (
        <>
          <TransactionHistoryFilters
            filters={history.filters}
            categories={history.availableCategories}
            totalCount={history.totalCount}
            filteredCount={history.filteredCount}
            hasActiveFilters={
              history.hasActiveFilters
            }
            onSearchChange={history.setSearch}
            onKindChange={history.setKind}
            onCategoryChange={history.setCategory}
            onClearFilters={history.clearFilters}
          />

          {history.filteredCount === 0 ? (
            <EmptyState
              icon="magnifyingglass"
              title="No matching transactions"
              description={
                "Try another search or clear your " +
                "filters to see more transactions."
              }
              actionLabel="Clear filters"
              onAction={history.clearFilters}
            />
          ) : (
            <View style={{ gap: spacing.xl }}>
              {history.groups.map((group) => (
                <TransactionDateGroup
                  key={group.date}
                  group={group}
                  onOpenTransaction={
                    onOpenTransaction
                  }
                />
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}