
import { describe, expect, it } from "@jest/globals";

import type {
    Category,
    CategoryKind,
} from "@/domain/models/category";

import {
    getCategoriesForTransactionKind,
    getTransactionKind,
} from "../transaction-kind";

function createCategory(
  kind: CategoryKind,
): Category {
  return {
    id: kind,
    name: kind,
    kind,
    isSystem: true,
    createdAt: "2026-12-10T00:00:00Z",
    updatedAt: "2026-12-10T00:00:00Z",
  };
}

const categories = [
  createCategory("expense"),
  createCategory("income"),
  createCategory("reimbursement"),
  createCategory("principal"),
  createCategory("escrow"),
];

describe("getTransactionKind", () => {
  it("maps expenses correctly", () => {
    expect(getTransactionKind("expense"))
      .toBe("expense");
  });

  it("maps income correctly", () => {
    expect(getTransactionKind("income"))
      .toBe("income");
  });

  it("groups reimbursements under income", () => {
    expect(getTransactionKind("reimbursement"))
      .toBe("income");
  });

  it("groups principal under other", () => {
    expect(getTransactionKind("principal"))
      .toBe("other");
  });

  it("groups escrow under other", () => {
    expect(getTransactionKind("escrow"))
      .toBe("other");
  });
});

describe("getCategoriesForTransactionKind", () => {
  it("returns only expense categories", () => {
    expect(
      getCategoriesForTransactionKind(
        categories,
        "expense",
      ),
    ).toEqual([categories[0]]);
  });

  it("returns income and reimbursement categories", () => {
    expect(
      getCategoriesForTransactionKind(
        categories,
        "income",
      ),
    ).toEqual([categories[1], categories[2]]);
  });

  it("returns principal and escrow categories", () => {
    expect(
      getCategoriesForTransactionKind(
        categories,
        "other",
      ),
    ).toEqual([categories[3], categories[4]]);
  });

  it("handles an empty category collection", () => {
    expect(
      getCategoriesForTransactionKind([], "expense"),
    ).toEqual([]);
  });
});
