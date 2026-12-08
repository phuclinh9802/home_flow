
import type { SQLiteDatabase } from "expo-sqlite";

import type { CategoryRepositoryPort } from "@/application/ports/category-repository";
import type {
  Category,
  CategoryKind,
} from "@/domain/models/category";
import {
  mapCategoryRow,
  type CategoryRow,
} from "../mappers/category.mapper";

export class CategoryRepository
  implements CategoryRepositoryPort {
    constructor(
      private readonly db: SQLiteDatabase,
    ) { }

  async findAll(): Promise<Category[]> {
    const rows = await this.db.getAllAsync<CategoryRow>(
      `SELECT *
       FROM categories
       ORDER BY name ASC, id ASC;`,
    );

    return rows.map(mapCategoryRow);
  }

  async findById(
    id: string,
  ): Promise<Category | null> {
    const row = await this.db.getFirstAsync<CategoryRow>(
      `SELECT *
       FROM categories
       WHERE id = ?;`,
      [id],
    );

    return row ? mapCategoryRow(row) : null;
  }

  async findByKind(
    kind: CategoryKind,
  ): Promise<Category[]> {
    const rows = await this.db.getAllAsync<CategoryRow>(
      `SELECT *
       FROM categories
       WHERE kind = ?
       ORDER BY name ASC, id ASC;`,
      [kind],
    );

    return rows.map(mapCategoryRow);
  }
}
