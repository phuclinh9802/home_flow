import { describe, expect, it } from "@jest/globals";

import {
    DEFAULT_TRANSACTION_HISTORY_FILTERS,
    reconcileTransactionHistoryFilters,
    type TransactionHistoryFilters,
} from "../transaction-history";

const FILTERS: TransactionHistoryFilters = {
  search: "electricity",
  kind: "expense",
  categoryId: "electricity",
};

const CATEGORIES = [{ id: "electricity" }, { id: "water" }];

describe("reconcileTransactionHistoryFilters", () => {
  it("preserves default filters", () => {
    const filters = {
      ...DEFAULT_TRANSACTION_HISTORY_FILTERS,
    };

    expect(reconcileTransactionHistoryFilters(filters, CATEGORIES, true)).toBe(
      filters,
    );
  });

  it("preserves a valid category selection", () => {
    expect(reconcileTransactionHistoryFilters(FILTERS, CATEGORIES, true)).toBe(
      FILTERS,
    );
  });

  it("clears an unavailable category after loading", () => {
    expect(
      reconcileTransactionHistoryFilters(FILTERS, [{ id: "water" }], true),
    ).toEqual({
      ...FILTERS,
      categoryId: null,
    });
  });

  it("preserves category selection while loading", () => {
    expect(reconcileTransactionHistoryFilters(FILTERS, [], false)).toBe(
      FILTERS,
    );
  });

  it("clears category selection in an empty ready period", () => {
    expect(reconcileTransactionHistoryFilters(FILTERS, [], true)).toEqual({
      ...FILTERS,
      categoryId: null,
    });
  });

  it("preserves the search query when clearing a category", () => {
    const result = reconcileTransactionHistoryFilters(FILTERS, [], true);

    expect(result.search).toBe("electricity");
  });

  it("preserves transaction kind when clearing a category", () => {
    const result = reconcileTransactionHistoryFilters(FILTERS, [], true);

    expect(result.kind).toBe("expense");
  });

  it("does not mutate the original filters", () => {
    const filters = Object.freeze({
      ...FILTERS,
    });

    reconcileTransactionHistoryFilters(filters, [], true);

    expect(filters).toEqual(FILTERS);
  });

  it("is idempotent after clearing an unavailable category", () => {
    const reconciled = reconcileTransactionHistoryFilters(FILTERS, [], true);

    expect(reconcileTransactionHistoryFilters(reconciled, [], true)).toBe(
      reconciled,
    );
  });

  it("does not restore a previously cleared category", () => {
    const reconciled = reconcileTransactionHistoryFilters(FILTERS, [], true);

    expect(
      reconcileTransactionHistoryFilters(reconciled, CATEGORIES, true),
    ).toBe(reconciled);

    expect(reconciled.categoryId).toBeNull();
  });
});
