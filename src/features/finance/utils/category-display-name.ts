import type { TFunction } from "i18next";

import type { Category } from "@/domain/models/category";
import { en } from "@/localization/resources/en";

export type SystemCategoryId = keyof typeof en.categories;

export function isSystemCategoryId(id: string): id is SystemCategoryId {
  return Object.prototype.hasOwnProperty.call(en.categories, id);
}

export function getCategoryDisplayName(
  category: Pick<Category, "id" | "name" | "isSystem">,
  t: TFunction,
): string {
  if (!category.isSystem || !isSystemCategoryId(category.id)) {
    return category.name;
  }

  return t(`categories.${category.id}`, {
    defaultValue: category.name,
  });
}
