
export type CategoryKind =
  | "expense"
  | "income"
  | "reimbursement"
  | "principal"
  | "escrow";

export type Category = {
  readonly id: string;
  name: string;
  kind: CategoryKind;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
};
