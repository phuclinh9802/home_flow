import type { Property } from "@/domain/models/property";

export interface PropertyRepositoryPort {
  findAll(): Promise<Property[]>;

  findById(id: string): Promise<Property | null>;

  create(property: Property): Promise<void>;

  update(property: Property): Promise<void>;
}
