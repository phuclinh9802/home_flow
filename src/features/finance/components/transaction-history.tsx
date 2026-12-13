import { View } from "react-native";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { useTransactionHistory } from "../hooks/use-transaction-history";

import { TransactionDateGroup } from "./transaction-date-group";

import { TransactionHistoryFilters } from "./transaction-history-filters";

type TransactionHistoryProps = {
  entries: readonly DashboardTransaction[];
  onOpenTransaction: (transactionId: string) => void;
  onAddTransaction: () => void;
};

export function TransactionHistory({
  entries,
  onOpenTransaction,
  onAddTransaction,
}: TransactionHistoryProps) {
  const { spacing } = useHomeFlowTheme();

  const history = useTransactionHistory(entries);

  const recordLabel =
    `${history.totalCount} ` +
    (history.totalCount === 1 ? "record" : "records");

  return (
    <View style={{ gap: spacing.md }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <AppText variant="h3" accessibilityRole="header" style={{ flex: 1 }}>
          Transactions
        </AppText>

        <AppText variant="caption" tone="textTertiary">
          {recordLabel}
        </AppText>
      </View>

      {history.totalCount === 0 ? (
        <EmptyState
          icon="wallet.pass"
          title="No transactions"
          description="No financial activity recorded for this period."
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
            hasActiveFilters={history.hasActiveFilters}
            onSearchChange={history.setSearch}
            onKindChange={history.setKind}
            onCategoryChange={history.setCategory}
            onClearFilters={history.clearFilters}
          />

          {history.filteredCount === 0 ? (
            <EmptyState
              icon="magnifyingglass"
              title="No matching transactions"
              description="Try another search or adjust your filters."
              actionLabel="Clear filters"
              onAction={history.clearFilters}
            />
          ) : (
            <View
              style={{
                gap: spacing.lg,
                paddingTop: spacing.xs,
              }}
            >
              {history.groups.map((group) => (
                <TransactionDateGroup
                  key={group.date}
                  group={group}
                  onOpenTransaction={onOpenTransaction}
                />
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}
