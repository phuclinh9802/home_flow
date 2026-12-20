import type { Category } from "@/domain/models/category";

import { en } from "@/localization/resources/en";
import { vi } from "@/localization/resources/vi";
import { normalizeSearchText } from "@/localization/search/normalize-search-text";

import { isSystemCategoryId } from "./category-display-name";

type SearchableCategory = Pick<Category, "id" | "name" | "isSystem">;

export function getCategorySearchTerms(category: SearchableCategory): string[] {
  const names = [category.name];

  if (category.isSystem && isSystemCategoryId(category.id)) {
    names.push(en.categories[category.id], vi.categories[category.id]);
  }

  return [...new Set(names.map(normalizeSearchText).filter(Boolean))];
}

export function matchesCategorySearch(
  category: SearchableCategory,
  query: string,
): boolean {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return true;
  }

  return getCategorySearchTerms(category).some((term) =>
    term.includes(normalizedQuery),
  );
}
