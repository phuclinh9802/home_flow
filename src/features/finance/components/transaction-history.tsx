import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useFormatters } from "@/localization/formatting";

import { useTransactionHistory } from "../hooks/use-transaction-history";

import { TransactionDateGroup } from "./transaction-date-group";
import { TransactionHistoryFilters } from "./transaction-history-filters";
import { TransactionHistorySkeleton } from "./transaction-history-skeleton";

type TransactionHistoryState =
  | {
      status: "loading";
    }
  | {
      status: "error";
      message: string;
    }
  | {
      status: "ready";
      entries: readonly DashboardTransaction[];
    };

type TransactionHistoryProps = {
  state: TransactionHistoryState;
  onOpenTransaction: (transactionId: string) => void;
  onAddTransaction: () => void;
  onRetry: () => void;
};

const EMPTY_ENTRIES: readonly DashboardTransaction[] = [];

export function TransactionHistory({
  state,
  onOpenTransaction,
  onAddTransaction,
  onRetry,
}: TransactionHistoryProps) {
  const { t } = useTranslation();
  const { formatNumber } = useFormatters();
  const { spacing } = useHomeFlowTheme();

  const isReady = state.status === "ready";

  const entries = state.status === "ready" ? state.entries : EMPTY_ENTRIES;

  const history = useTransactionHistory(entries, isReady);

  const recordLabel = isReady
    ? t("transactionHistory.records", {
        count: history.totalCount,
        formattedCount: formatNumber(history.totalCount),
      })
    : state.status === "error"
      ? t("common.unavailable")
      : t("common.loading");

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
          {t("finance.transactions")}
        </AppText>

        <AppText
          variant="caption"
          tone="textTertiary"
          accessibilityLiveRegion="polite"
        >
          {recordLabel}
        </AppText>
      </View>

      <TransactionHistoryFilters
        filters={history.filters}
        categories={history.availableCategories}
        totalCount={history.totalCount}
        filteredCount={history.filteredCount}
        hasActiveFilters={history.hasActiveFilters}
        isReady={isReady}
        onSearchChange={history.setSearch}
        onKindChange={history.setKind}
        onCategoryChange={history.setCategory}
        onClearFilters={history.clearFilters}
      />

      {state.status === "loading" ? (
        <TransactionHistorySkeleton />
      ) : state.status === "error" ? (
        <EmptyState
          icon="exclamationmark.circle"
          title={t("transactionHistory.loadFailedTitle")}
          description={t("transactionHistory.loadFailedDescription")}
          actionLabel={t("common.retry")}
          onAction={onRetry}
        />
      ) : history.totalCount === 0 ? (
        <EmptyState
          icon="wallet.pass"
          title={t("transactionHistory.noTransactions")}
          description={t("transactionHistory.noTransactionsDescription")}
          actionLabel={t("finance.addTransaction")}
          onAction={onAddTransaction}
        />
      ) : history.filteredCount === 0 ? (
        <EmptyState
          icon="magnifyingglass"
          title={t("transactionHistory.noMatchingTransactions")}
          description={t(
            "transactionHistory.noMatchingTransactionsDescription",
          )}
          actionLabel={t("finance.clearFilters")}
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
    </View>
  );
}
