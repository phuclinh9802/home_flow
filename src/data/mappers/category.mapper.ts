
import type {
    Category,
    CategoryKind,
} from "@/domain/models/category";

export type CategoryRow = {
  id: string;
  name: string;
  kind: CategoryKind;
  is_system: number;
  created_at: string;
  updated_at: string;
};

export function mapCategoryRow(
  row: CategoryRow,
): Category {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    isSystem: row.is_system === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
