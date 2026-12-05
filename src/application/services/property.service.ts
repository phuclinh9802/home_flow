
import type { Property } from "@/domain/models/property";
import { isValidCalendarDate } from "@/domain/utils/calendar-date";
import {
    fromDollars,
    toCents,
    type Money,
} from "@/domain/value-objects/money";

import type { PropertyRepositoryPort } from "../ports/property-repository";
import type { Clock, IdGenerator } from "../ports/runtime";

export type CreatePropertyInput = {
  name: string;
  address: string;
  purchasePrice?: string | null;
  purchaseDate?: string | null;
};

export type UpdatePropertyInput = CreatePropertyInput;

type ValidatedPropertyInput = {
  name: string;
  address: string;
  purchasePrice: Money | null;
  purchaseDate: string | null;
};

export class PropertyService {
  constructor(
    private readonly repository: PropertyRepositoryPort,
    private readonly idGenerator: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async createProperty(
    input: CreatePropertyInput,
  ): Promise<Property> {
    const validated = this.validateInput(input);

    const now = this.clock.now();

    const property: Property = {
      id: this.idGenerator.generate(),
      ...validated,
      createdAt: now,
      updatedAt: now,
    };

    await this.repository.create(property);

    return property;
  }

  async getProperties(): Promise<Property[]> {
    return this.repository.findAll();
  }

  async getProperty(
    id: string,
  ): Promise<Property | null> {
    return this.repository.findById(id);
  }

  async updateProperty(
    id: string,
    input: UpdatePropertyInput,
  ): Promise<Property> {
    const existing =
      await this.repository.findById(id);

    if (!existing) {
      throw new Error(`Property not found: ${id}`);
    }

    const validated = this.validateInput(input);

    const updated: Property = {
      ...existing,
      ...validated,
      updatedAt: this.clock.now(),
    };

    await this.repository.update(updated);

    return updated;
  }

  private validateInput(
    input: CreatePropertyInput,
  ): ValidatedPropertyInput {
    const name = input.name.trim();
    const address = input.address.trim();

    if (!name) {
      throw new Error("Property name is required.");
    }

    if (name.length > 100) {
      throw new Error(
        "Property name must not exceed 100 characters.",
      );
    }

    if (!address) {
      throw new Error("Property address is required.");
    }

    if (address.length > 500) {
      throw new Error(
        "Property address must not exceed 500 characters.",
      );
    }

    let purchasePrice: Money | null = null;

    const priceInput = input.purchasePrice?.trim();

    if (priceInput) {
      purchasePrice = fromDollars(priceInput);

      if (toCents(purchasePrice) < 0) {
        throw new Error(
          "Purchase price cannot be negative.",
        );
      }
    }

    const purchaseDate =
      input.purchaseDate?.trim() || null;

    if (
      purchaseDate !== null &&
      !isValidCalendarDate(purchaseDate)
    ) {
      throw new Error(
        "Purchase date must be a valid YYYY-MM-DD date.",
      );
    }

    return {
      name,
      address,
      purchasePrice,
      purchaseDate,
    };
  }
}
