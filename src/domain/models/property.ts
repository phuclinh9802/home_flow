
export type Property = {
  readonly id: string;
  name: string;
  address: string;
  purchasePrice: Money | null;
  purchaseDate: string | null;
  createdAt: string;
  updatedAt: string;
};

import type { Money } from "../value-objects/money";

