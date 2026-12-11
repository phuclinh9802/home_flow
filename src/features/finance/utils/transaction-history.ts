import type {
    DashboardTransaction,
} from "@/application/services/financial-dashboard.service";

import {
    addCalendarDays,
    formatCalendarDate,
} from "@/domain/utils/date-conversion";

import { getLocalDate } from "@/domain/utils/local-calendar";

import {
    getTransactionKind,
    type TransactionKind,
} from "./transaction-kind";

export type TransactionHistoryKind =
    | "all"
    | TransactionKind;

export type TransactionHistoryFilters = {
    search: string;
    kind: TransactionHistoryKind;
    categoryId: string | null;
};

export type TransactionDateGroup = {
    date: string;
    label: string;
    entries: readonly DashboardTransaction[];
};

export const DEFAULT_TRANSACTION_HISTORY_FILTERS:
    Readonly<TransactionHistoryFilters> = {
        search: "",
        kind: "all",
        categoryId: null,
    };

function normalizeSearch(value: string): string {
    return value.trim().toLowerCase();
}

export function filterTransactions(
    entries: readonly DashboardTransaction[],
    filters: TransactionHistoryFilters,
): DashboardTransaction[] {
    const search = normalizeSearch(filters.search);

    return entries.filter(({ transaction, category }) => {
        if (
            filters.kind !== "all" &&
            getTransactionKind(category.kind) !== filters.kind
        ) {
            return false;
        }

        if (
            filters.categoryId !== null &&
            category.id !== filters.categoryId
        ) {
            return false;
        }

        if (!search) {
            return true;
        }

        const searchableText = normalizeSearch(
            [
                transaction.description,
                category.name,
                transaction.notes ?? "",
            ].join(" "),
        );

        return searchableText.includes(search);
    });
}

export function getTransactionDateLabel(
    date: string,
    referenceDate: string = getLocalDate(),
): string {
    if (date === referenceDate) {
        return "Today";
    }

    if (date === addCalendarDays(referenceDate, -1)) {
        return "Yesterday";
    }

    return formatCalendarDate(date);
}

export function groupTransactionsByDate(
    entries: readonly DashboardTransaction[],
    referenceDate: string = getLocalDate(),
): TransactionDateGroup[] {
    const groups = new Map<
        string,
        DashboardTransaction[]
    >();

    const sortedEntries = [...entries].sort((a, b) => {
        return (
            b.transaction.date.localeCompare(
                a.transaction.date,
            ) ||
            b.transaction.createdAt.localeCompare(
                a.transaction.createdAt,
            ) ||
            b.transaction.id.localeCompare(
                a.transaction.id,
            )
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

    return Array.from(
        groups,
        ([date, groupEntries]) => ({
            date,
            label: getTransactionDateLabel(
                date,
                referenceDate,
            ),
            entries: groupEntries,
        }),
    );
}

export function hasActiveTransactionHistoryFilters(
    filters: TransactionHistoryFilters,
): boolean {
    return (
        normalizeSearch(filters.search).length > 0 ||
        filters.kind !== "all" ||
        filters.categoryId !== null
    );
}