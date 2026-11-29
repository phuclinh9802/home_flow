
import type { Money } from "../value-objects/money";

export type Transaction = {
  readonly id: string;
  propertyId: string;
  categoryId: string;
  amount: Money;
  date: string;
  description: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};
