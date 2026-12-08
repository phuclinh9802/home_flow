import type {
    Category,
    CategoryKind,
} from "@/domain/models/category";

export interface CategoryRepositoryPort {
  findAll(): Promise<Category[]>;

  findById(id: string): Promise<Category | null>;

  findByKind(kind: CategoryKind): Promise<Category[]>;
}
