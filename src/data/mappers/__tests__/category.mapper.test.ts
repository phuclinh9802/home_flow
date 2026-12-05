
import { describe, expect, it } from "@jest/globals";

import type { CategoryKind } from "@/domain/models/category";

import {
    mapCategoryRow,
    type CategoryRow,
} from "../category.mapper";

const row: CategoryRow = {
  id: "electricity",
  name: "Electricity",
  kind: "expense",
  is_system: 1,
  created_at: "2026-12-04T00:00:00.000Z",
  updated_at: "2026-12-04T00:00:00.000Z",
};

describe("mapCategoryRow", () => {
  it("maps database columns to domain properties", () => {
    expect(mapCategoryRow(row)).toEqual({
      id: row.id,
      name: row.name,
      kind: row.kind,
      isSystem: true,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  });

  it("maps system category to true", () => {
    expect(mapCategoryRow(row).isSystem).toBe(true);
  });

  it("maps non-system category to false", () => {
    expect(
      mapCategoryRow({
        ...row,
        is_system: 0,
      }).isSystem,
    ).toBe(false);
  });

  const kinds: CategoryKind[] = [
    "expense",
    "income",
    "reimbursement",
    "principal",
    "escrow",
  ];

  it.each(kinds)("preserves category kind: %s", (kind) => {
    expect(
      mapCategoryRow({
        ...row,
        kind,
      }).kind,
    ).toBe(kind);
  });
});
