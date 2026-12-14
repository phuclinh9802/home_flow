import { useMemo, useState } from "react";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import type { Category } from "@/domain/models/category";

import { getLocalDate } from "@/domain/utils/local-calendar";

import {
  DEFAULT_TRANSACTION_HISTORY_FILTERS,
  filterTransactions,
  groupTransactionsByDate,
  hasActiveTransactionHistoryFilters,
  reconcileTransactionHistoryFilters,
  type TransactionHistoryFilters,
  type TransactionHistoryKind,
} from "../utils/transaction-history";

import { getTransactionKind } from "../utils/transaction-kind";

export function useTransactionHistory(
  entries: readonly DashboardTransaction[],
  isReady = true,
) {
  const [storedFilters, setFilters] = useState<TransactionHistoryFilters>(
    () => ({
      ...DEFAULT_TRANSACTION_HISTORY_FILTERS,
    }),
  );

  const referenceDate = getLocalDate();

  const availableCategories = useMemo(() => {
    const categories = new Map<string, Category>();

    for (const { category } of entries) {
      if (
        storedFilters.kind !== "all" &&
        getTransactionKind(category.kind) !== storedFilters.kind
      ) {
        continue;
      }

      categories.set(category.id, category);
    }

    return Array.from(categories.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [entries, storedFilters.kind]);

  const filters = useMemo(
    () =>
      reconcileTransactionHistoryFilters(
        storedFilters,
        availableCategories,
        isReady,
      ),
    [storedFilters, availableCategories, isReady],
  );

  if (filters !== storedFilters) {
    setFilters(filters);
  }

  const filteredEntries = useMemo(
    () => filterTransactions(entries, filters),
    [entries, filters],
  );

  const groups = useMemo(
    () => groupTransactionsByDate(filteredEntries, referenceDate),
    [filteredEntries, referenceDate],
  );

  function setSearch(search: string): void {
    setFilters((previous) => ({
      ...previous,
      search,
    }));
  }

  function setKind(kind: TransactionHistoryKind): void {
    setFilters((previous) => {
      if (previous.kind === kind) {
        return previous;
      }

      return {
        ...previous,
        kind,
        categoryId: null,
      };
    });
  }

  function setCategory(categoryId: string | null): void {
    setFilters((previous) => ({
      ...previous,
      categoryId,
    }));
  }

  function clearFilters(): void {
    setFilters({
      ...DEFAULT_TRANSACTION_HISTORY_FILTERS,
    });
  }

  return {
    filters,
    groups,
    availableCategories,
    totalCount: entries.length,
    filteredCount: filteredEntries.length,
    hasActiveFilters: hasActiveTransactionHistoryFilters(filters),
    setSearch,
    setKind,
    setCategory,
    clearFilters,
  };
}
