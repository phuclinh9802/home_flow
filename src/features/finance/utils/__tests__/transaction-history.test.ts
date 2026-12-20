import { describe, expect, it } from "@jest/globals";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import type { CategoryKind } from "@/domain/models/category";

import { fromDollars } from "@/domain/value-objects/money";

import {
  DEFAULT_TRANSACTION_HISTORY_FILTERS,
  filterTransactions,
  getTransactionDateLabel,
  getTransactionRelativeDate,
  groupTransactionsByDate,
  hasActiveTransactionHistoryFilters,
  type TransactionHistoryFilters,
} from "../transaction-history";

const REFERENCE_DATE = "2026-12-11";
const TIMESTAMP = "2026-12-11T12:00:00.000Z";

function createEntry(
  id: string,
  description: string,
  categoryId: string,
  categoryName: string,
  kind: CategoryKind,
  date: string,
  notes: string | null = null,
  createdAt: string = TIMESTAMP,
): DashboardTransaction {
  return {
    transaction: {
      id,
      propertyId: "property-1",
      categoryId,
      description,
      amount: fromDollars("100.00"),
      date,
      notes,
      createdAt,
      updatedAt: createdAt,
    },
    category: {
      id: categoryId,
      name: categoryName,
      kind,
      isSystem: true,
      createdAt: TIMESTAMP,
      updatedAt: TIMESTAMP,
    },
  };
}

const entries = [
  createEntry(
    "1",
    "Kitchen faucet repair",
    "maintenance",
    "Home Maintenance",
    "expense",
    "2026-12-10",
    "Paid contractor in cash",
  ),
  createEntry(
    "2",
    "Monthly room rent",
    "rent",
    "Rental Income",
    "income",
    "2026-12-11",
  ),
  createEntry(
    "3",
    "Electricity bill",
    "electricity",
    "Electricity",
    "expense",
    "2026-12-09",
  ),
  createEntry(
    "4",
    "Roommate utility payment",
    "utilities",
    "Utility Reimbursement",
    "reimbursement",
    "2026-12-11",
  ),
  createEntry(
    "5",
    "Mortgage principal",
    "principal",
    "Mortgage Principal",
    "principal",
    "2026-12-05",
  ),
  createEntry(
    "6",
    "Mortgage escrow",
    "escrow",
    "Mortgage Escrow",
    "escrow",
    "2026-12-05",
  ),
];

function filters(
  overrides: Partial<TransactionHistoryFilters> = {},
): TransactionHistoryFilters {
  return {
    ...DEFAULT_TRANSACTION_HISTORY_FILTERS,
    ...overrides,
  };
}

function ids(results: readonly DashboardTransaction[]): string[] {
  return results.map(({ transaction }) => transaction.id);
}

describe("filterTransactions", () => {
  it("returns all entries with default filters", () => {
    expect(filterTransactions(entries, filters())).toEqual(entries);
  });

  it("searches transaction descriptions", () => {
    expect(
      ids(filterTransactions(entries, filters({ search: "faucet" }))),
    ).toEqual(["1"]);
  });

  it("searches category names", () => {
    expect(
      ids(filterTransactions(entries, filters({ search: "Home Maintenance" }))),
    ).toEqual(["1"]);
  });

  it("searches transaction notes", () => {
    expect(
      ids(filterTransactions(entries, filters({ search: "contractor" }))),
    ).toEqual(["1"]);
  });

  it("ignores search casing", () => {
    expect(
      ids(filterTransactions(entries, filters({ search: "FAUCET" }))),
    ).toEqual(["1"]);
  });

  it("trims surrounding whitespace", () => {
    expect(
      ids(filterTransactions(entries, filters({ search: "  faucet  " }))),
    ).toEqual(["1"]);
  });

  it("treats whitespace-only search as empty", () => {
    expect(filterTransactions(entries, filters({ search: "   " }))).toEqual(
      entries,
    );
  });

  it("handles null notes", () => {
    expect(
      ids(filterTransactions(entries, filters({ search: "room rent" }))),
    ).toEqual(["2"]);
  });

  it("returns no results for unmatched searches", () => {
    expect(
      filterTransactions(entries, filters({ search: "unmatched" })),
    ).toEqual([]);
  });

  it("filters expenses", () => {
    expect(
      ids(filterTransactions(entries, filters({ kind: "expense" }))),
    ).toEqual(["1", "3"]);
  });

  it("includes reimbursements in income", () => {
    expect(
      ids(filterTransactions(entries, filters({ kind: "income" }))),
    ).toEqual(["2", "4"]);
  });

  it("includes principal and escrow in other", () => {
    expect(
      ids(filterTransactions(entries, filters({ kind: "other" }))),
    ).toEqual(["5", "6"]);
  });

  it("filters by category ID", () => {
    expect(
      ids(filterTransactions(entries, filters({ categoryId: "electricity" }))),
    ).toEqual(["3"]);
  });

  it("returns no results for unknown categories", () => {
    expect(
      filterTransactions(entries, filters({ categoryId: "unknown" })),
    ).toEqual([]);
  });

  it("combines search and type filters", () => {
    expect(
      ids(
        filterTransactions(
          entries,
          filters({
            search: "mortgage",
            kind: "other",
          }),
        ),
      ),
    ).toEqual(["5", "6"]);
  });

  it("combines all three filters", () => {
    expect(
      ids(
        filterTransactions(
          entries,
          filters({
            search: "repair",
            kind: "expense",
            categoryId: "maintenance",
          }),
        ),
      ),
    ).toEqual(["1"]);
  });

  it("rejects incompatible filter combinations", () => {
    expect(
      filterTransactions(
        entries,
        filters({
          kind: "income",
          categoryId: "maintenance",
        }),
      ),
    ).toEqual([]);
  });

  it("handles an empty transaction collection", () => {
    expect(filterTransactions([], filters())).toEqual([]);
  });

  it("does not mutate the original collection", () => {
    const original = [...entries];
    const frozen = Object.freeze([...entries]);

    filterTransactions(frozen, filters({ kind: "income" }));

    expect(frozen).toEqual(original);
  });
});

describe("getTransactionDateLabel", () => {
  it("labels the reference date as Today", () => {
    expect(getTransactionDateLabel("2026-12-11", REFERENCE_DATE)).toBe("Today");
  });

  it("labels the preceding date as Yesterday", () => {
    expect(getTransactionDateLabel("2026-12-10", REFERENCE_DATE)).toBe(
      "Yesterday",
    );
  });

  it("formats historical dates", () => {
    expect(getTransactionDateLabel("2026-12-05", REFERENCE_DATE)).toBe(
      "December 5, 2026",
    );
  });

  it("handles month boundaries", () => {
    expect(getTransactionDateLabel("2026-11-30", "2026-12-01")).toBe(
      "Yesterday",
    );
  });

  it("handles year boundaries", () => {
    expect(getTransactionDateLabel("2026-12-31", "2027-01-01")).toBe(
      "Yesterday",
    );
  });

  it("formats future dates without relative labels", () => {
    expect(getTransactionDateLabel("2026-12-12", REFERENCE_DATE)).toBe(
      "December 12, 2026",
    );
  });
});

describe("groupTransactionsByDate", () => {
  it("groups transactions by calendar date", () => {
    const groups = groupTransactionsByDate(entries, REFERENCE_DATE);

    expect(groups).toHaveLength(4);
    expect(groups.map((group) => group.entries.length)).toEqual([2, 1, 1, 2]);
  });

  it("sorts date groups newest first", () => {
    const groups = groupTransactionsByDate(entries, REFERENCE_DATE);

    expect(groups.map((group) => group.date)).toEqual([
      "2026-12-11",
      "2026-12-10",
      "2026-12-09",
      "2026-12-05",
    ]);
  });

  it("assigns correct group labels", () => {
    const groups = groupTransactionsByDate(entries, REFERENCE_DATE);

    expect(groups.map((group) => group.label)).toEqual([
      "Today",
      "Yesterday",
      "December 9, 2026",
      "December 5, 2026",
    ]);
  });

  it("sorts equal timestamps by descending ID", () => {
    const groups = groupTransactionsByDate(entries, REFERENCE_DATE);

    expect(ids(groups[0].entries)).toEqual(["4", "2"]);
  });

  it("sorts same-day entries by creation time", () => {
    const older = createEntry(
      "9",
      "Older record",
      "maintenance",
      "Home Maintenance",
      "expense",
      REFERENCE_DATE,
      null,
      "2026-12-11T08:00:00.000Z",
    );

    const newer = createEntry(
      "8",
      "Newer record",
      "maintenance",
      "Home Maintenance",
      "expense",
      REFERENCE_DATE,
      null,
      "2026-12-11T18:00:00.000Z",
    );

    const groups = groupTransactionsByDate([older, newer], REFERENCE_DATE);

    expect(ids(groups[0].entries)).toEqual(["8", "9"]);
  });

  it("handles empty collections", () => {
    expect(groupTransactionsByDate([], REFERENCE_DATE)).toEqual([]);
  });

  it("does not mutate input ordering", () => {
    const original = [...entries];
    const frozen = Object.freeze([...entries]);

    groupTransactionsByDate(frozen, REFERENCE_DATE);

    expect(frozen).toEqual(original);
  });
});

describe("hasActiveTransactionHistoryFilters", () => {
  it("returns false for default filters", () => {
    expect(hasActiveTransactionHistoryFilters(filters())).toBe(false);
  });

  it("returns false for whitespace-only search", () => {
    expect(hasActiveTransactionHistoryFilters(filters({ search: "   " }))).toBe(
      false,
    );
  });

  it("detects an active search", () => {
    expect(
      hasActiveTransactionHistoryFilters(filters({ search: "repair" })),
    ).toBe(true);
  });

  it("detects an active type filter", () => {
    expect(
      hasActiveTransactionHistoryFilters(filters({ kind: "expense" })),
    ).toBe(true);
  });

  it("detects an active category filter", () => {
    expect(
      hasActiveTransactionHistoryFilters(
        filters({ categoryId: "maintenance" }),
      ),
    ).toBe(true);
  });
});

describe("getTransactionRelativeDate", () => {
  it.each([
    ["2026-12-11", "2026-12-11", "today"],
    ["2026-12-10", "2026-12-11", "yesterday"],
    ["2026-12-09", "2026-12-11", undefined],
    ["2026-12-12", "2026-12-11", undefined],
    ["2026-11-30", "2026-12-01", "yesterday"],
    ["2026-12-31", "2027-01-01", "yesterday"],
    ["2028-02-29", "2028-03-01", "yesterday"],
  ])("classifies %s relative to %s", (date, referenceDate, expected) => {
    expect(getTransactionRelativeDate(date, referenceDate)).toBe(expected);
  });

  it("assigns stable relative identifiers to groups", () => {
    const groups = groupTransactionsByDate(entries, REFERENCE_DATE);

    expect(groups.map((group) => group.relativeDate)).toEqual([
      "today",
      "yesterday",
      undefined,
      undefined,
    ]);
  });

  it("preserves transaction identities and ordering", () => {
    const groups = groupTransactionsByDate(entries, REFERENCE_DATE);

    expect(groups.flatMap((group) => ids(group.entries))).toEqual([
      "4",
      "2",
      "1",
      "3",
      "6",
      "5",
    ]);
  });
});

describe("Bilingual transaction history search", () => {
  const bilingualEntries = [
    createEntry(
      "vi-1",
      "Thanh toán hóa đơn tháng 12",
      "electricity",
      "Electricity",
      "expense",
      REFERENCE_DATE,
      "Đã thanh toán qua ngân hàng",
    ),
    createEntry(
      "vi-2",
      "Kiểm thử HomeFlow",
      "water",
      "Water",
      "expense",
      REFERENCE_DATE,
      "Ghi chú tiếng Việt",
    ),
    createEntry(
      "vi-3",
      "Monthly room payment",
      "rental-income",
      "Rental Income",
      "income",
      REFERENCE_DATE,
    ),
    createEntry(
      "vi-4",
      "Annual insurance payment",
      "home-insurance",
      "Home Insurance",
      "expense",
      REFERENCE_DATE,
    ),
  ];

  it.each([
    ["tien dien", ["vi-1"]],
    ["TIỀN ĐIỆN", ["vi-1"]],
    ["điện", ["vi-1"]],
    ["dien", ["vi-1"]],
    ["electricity", ["vi-1"]],
    ["ELECTRICITY", ["vi-1"]],
    ["tien nuoc", ["vi-2"]],
    ["water", ["vi-2"]],
    ["kiem thu", ["vi-2"]],
    ["KIỂM THỬ", ["vi-2"]],
    ["ghi chu", ["vi-2"]],
    ["tieng viet", ["vi-2"]],
    ["thanh toan", ["vi-1"]],
    ["ngan hang", ["vi-1"]],
    ["thu nhap", ["vi-3"]],
    ["rental income", ["vi-3"]],
    ["bao hiem", ["vi-4"]],
    ["home insurance", ["vi-4"]],
    ["  tien   dien  ", ["vi-1"]],
    ["khong ton tai", []],
    ["electricity tien", []],
  ])("matches bilingual query %j", (search, expected) => {
    expect(
      ids(filterTransactions(bilingualEntries, filters({ search }))),
    ).toEqual(expected);
  });

  it("returns all entries for an empty normalized query", () => {
    expect(
      filterTransactions(bilingualEntries, filters({ search: "   " })),
    ).toEqual(bilingualEntries);
  });

  it("combines bilingual search with transaction type", () => {
    expect(
      ids(
        filterTransactions(
          bilingualEntries,
          filters({
            search: "thu nhap",
            kind: "income",
          }),
        ),
      ),
    ).toEqual(["vi-3"]);
  });

  it("rejects incompatible transaction types", () => {
    expect(
      filterTransactions(
        bilingualEntries,
        filters({
          search: "tien dien",
          kind: "income",
        }),
      ),
    ).toEqual([]);
  });

  it("combines bilingual search with category ID", () => {
    expect(
      ids(
        filterTransactions(
          bilingualEntries,
          filters({
            search: "tien",
            categoryId: "electricity",
          }),
        ),
      ),
    ).toEqual(["vi-1"]);
  });

  it("combines all three filters", () => {
    expect(
      ids(
        filterTransactions(
          bilingualEntries,
          filters({
            search: "dien",
            kind: "expense",
            categoryId: "electricity",
          }),
        ),
      ),
    ).toEqual(["vi-1"]);
  });

  it("rejects incompatible category IDs", () => {
    expect(
      filterTransactions(
        bilingualEntries,
        filters({
          search: "tien dien",
          categoryId: "water",
        }),
      ),
    ).toEqual([]);
  });

  it("preserves custom category names without adding aliases", () => {
    const original = bilingualEntries[0];

    const customEntry = {
      ...original,
      category: {
        ...original.category,
        name: "Chi phí đặc biệt",
        isSystem: false,
      },
    };

    expect(
      filterTransactions(
        [customEntry],
        filters({ search: "chi phi dac biet" }),
      ),
    ).toEqual([customEntry]);

    expect(
      filterTransactions([customEntry], filters({ search: "electricity" })),
    ).toEqual([]);
  });

  it("preserves original transaction text and identity", () => {
    const entry = bilingualEntries[0];

    const frozenEntry = Object.freeze({
      transaction: Object.freeze({
        ...entry.transaction,
      }),
      category: Object.freeze({
        ...entry.category,
      }),
    });

    const results = filterTransactions(
      Object.freeze([frozenEntry]),
      filters({ search: "tien dien" }),
    );

    expect(results[0]).toBe(frozenEntry);

    expect(results[0].transaction.description).toBe(
      "Thanh toán hóa đơn tháng 12",
    );

    expect(results[0].transaction.notes).toBe("Đã thanh toán qua ngân hàng");

    expect(results[0].category.name).toBe("Electricity");
  });

  it("preserves original result ordering", () => {
    const results = filterTransactions(
      bilingualEntries,
      filters({ kind: "expense" }),
    );

    expect(ids(results)).toEqual(["vi-1", "vi-2", "vi-4"]);
  });
});
