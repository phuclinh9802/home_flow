
import type {
    Category,
    CategoryKind,
} from "@/domain/models/category";

export type TransactionKind =
  | "expense"
  | "income"
  | "other";

export const TRANSACTION_KINDS = [
  "expense",
  "income",
  "other",
] as const;

export const TRANSACTION_KIND_LABELS = {
  expense: "Expense",
  income: "Income",
  other: "Other",
} as const satisfies Record<TransactionKind, string>;

const CATEGORY_KINDS_BY_TRANSACTION_KIND = {
  expense: ["expense"],
  income: ["income", "reimbursement"],
  other: ["principal", "escrow"],
} as const satisfies Record<
  TransactionKind,
  readonly CategoryKind[]
>;

export function getTransactionKind(
  categoryKind: CategoryKind,
): TransactionKind {
  switch (categoryKind) {
    case "expense":
      return "expense";

    case "income":
    case "reimbursement":
      return "income";

    case "principal":
    case "escrow":
      return "other";
  }
}

export function getCategoriesForTransactionKind(
  categories: readonly Category[],
  kind: TransactionKind,
): Category[] {
  const allowedKinds: readonly CategoryKind[] =
    CATEGORY_KINDS_BY_TRANSACTION_KIND[kind];

  return categories.filter((category) =>
    allowedKinds.includes(category.kind),
  );
}
