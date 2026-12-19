import type { Property } from "@/domain/models/property";
import { isValidCalendarDate } from "@/domain/utils/calendar-date";
import { fromDollars, toCents, type Money } from "@/domain/value-objects/money";
import { PropertyError } from "../errors/property-error";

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

  async createProperty(input: CreatePropertyInput): Promise<Property> {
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

  async getProperty(id: string): Promise<Property | null> {
    return this.repository.findById(id);
  }

  async updateProperty(
    id: string,
    input: UpdatePropertyInput,
  ): Promise<Property> {
    const existing = await this.repository.findById(id);

    if (!existing) {
      throw new PropertyError(
        "PROPERTY_NOT_FOUND",
        `Property not found: ${id}`,
      );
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

  private validateInput(input: CreatePropertyInput): ValidatedPropertyInput {
    const name = input.name.trim();
    const address = input.address.trim();

    if (!name) {
      throw new PropertyError("NAME_REQUIRED", "Property name is required.");
    }

    if (name.length > 100) {
      throw new PropertyError(
        "NAME_TOO_LONG",
        "Property name must not exceed 100 characters.",
      );
    }

    if (!address) {
      throw new PropertyError(
        "ADDRESS_REQUIRED",
        "Property address is required.",
      );
    }

    if (address.length > 500) {
      throw new PropertyError(
        "ADDRESS_TOO_LONG",
        "Property address must not exceed 500 characters.",
      );
    }

    let purchasePrice: Money | null = null;

    const priceInput = input.purchasePrice?.trim();

    if (priceInput) {
      try {
        purchasePrice = fromDollars(priceInput);
      } catch (error) {
        throw new PropertyError(
          "INVALID_PURCHASE_PRICE",
          error instanceof Error ? error.message : "Invalid monetary amount.",
        );
      }

      if (toCents(purchasePrice) < 0) {
        throw new PropertyError(
          "NEGATIVE_PURCHASE_PRICE",
          "Purchase price cannot be negative.",
        );
      }
    }

    const purchaseDate = input.purchaseDate?.trim() || null;

    if (purchaseDate !== null && !isValidCalendarDate(purchaseDate)) {
      throw new PropertyError(
        "INVALID_PURCHASE_DATE",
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
