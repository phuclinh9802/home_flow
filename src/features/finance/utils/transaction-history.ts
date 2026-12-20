import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import type { Category } from "@/domain/models/category";
import {
    addCalendarDays,
    formatCalendarDate,
} from "@/domain/utils/date-conversion";
import { getLocalDate } from "@/domain/utils/local-calendar";
import { normalizeSearchText } from "@/localization/search/normalize-search-text";

import { getCategorySearchTerms } from "./category-search";
import { getTransactionKind, type TransactionKind } from "./transaction-kind";

export type TransactionHistoryKind = "all" | TransactionKind;

export type TransactionHistoryFilters = {
  search: string;
  kind: TransactionHistoryKind;
  categoryId: string | null;
};

export type TransactionDateGroup = {
  date: string;
  label: string;
  relativeDate?: "today" | "yesterday";
  entries: readonly DashboardTransaction[];
};

export const DEFAULT_TRANSACTION_HISTORY_FILTERS: Readonly<TransactionHistoryFilters> =
  {
    search: "",
    kind: "all",
    categoryId: null,
  };

export function filterTransactions(
  entries: readonly DashboardTransaction[],
  filters: TransactionHistoryFilters,
): DashboardTransaction[] {
  const search = normalizeSearchText(filters.search);

  return entries.filter(({ transaction, category }) => {
    if (
      filters.kind !== "all" &&
      getTransactionKind(category.kind) !== filters.kind
    ) {
      return false;
    }

    if (filters.categoryId !== null && category.id !== filters.categoryId) {
      return false;
    }

    if (!search) {
      return true;
    }

    const searchableFields = [
      normalizeSearchText(transaction.description),
      ...getCategorySearchTerms(category),
      normalizeSearchText(transaction.notes ?? ""),
    ];

    return searchableFields.some((field) => field.includes(search));
  });
}

export function getTransactionRelativeDate(
  date: string,
  referenceDate: string = getLocalDate(),
): TransactionDateGroup["relativeDate"] {
  if (date === referenceDate) {
    return "today";
  }

  if (date === addCalendarDays(referenceDate, -1)) {
    return "yesterday";
  }

  return undefined;
}

export function getTransactionDateLabel(
  date: string,
  referenceDate: string = getLocalDate(),
): string {
  const relativeDate = getTransactionRelativeDate(date, referenceDate);

  if (relativeDate === "today") {
    return "Today";
  }

  if (relativeDate === "yesterday") {
    return "Yesterday";
  }

  return formatCalendarDate(date);
}

export function groupTransactionsByDate(
  entries: readonly DashboardTransaction[],
  referenceDate: string = getLocalDate(),
): TransactionDateGroup[] {
  const groups = new Map<string, DashboardTransaction[]>();

  const sortedEntries = [...entries].sort((a, b) => {
    return (
      b.transaction.date.localeCompare(a.transaction.date) ||
      b.transaction.createdAt.localeCompare(a.transaction.createdAt) ||
      b.transaction.id.localeCompare(a.transaction.id)
    );
  });

  for (const entry of sortedEntries) {
    const date = entry.transaction.date;

    const existingGroup = groups.get(date);

    if (existingGroup) {
      existingGroup.push(entry);
    } else {
      groups.set(date, [entry]);
    }
  }

  return Array.from(groups, ([date, groupEntries]) => ({
    date,
    label: getTransactionDateLabel(date, referenceDate),
    relativeDate: getTransactionRelativeDate(date, referenceDate),
    entries: groupEntries,
  }));
}

export function hasActiveTransactionHistoryFilters(
  filters: TransactionHistoryFilters,
): boolean {
  return (
    normalizeSearchText(filters.search).length > 0 ||
    filters.kind !== "all" ||
    filters.categoryId !== null
  );
}

export function reconcileTransactionHistoryFilters(
  filters: TransactionHistoryFilters,
  availableCategories: readonly Pick<Category, "id">[],
  isReady: boolean,
): TransactionHistoryFilters {
  if (
    !isReady ||
    filters.categoryId === null ||
    availableCategories.some((category) => category.id === filters.categoryId)
  ) {
    return filters;
  }

  return {
    ...filters,
    categoryId: null,
  };
}
