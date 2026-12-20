import { beforeEach, describe, expect, it } from "@jest/globals";

import type { Property } from "@/domain/models/property";
import { fromCents, toCents } from "@/domain/value-objects/money";

import type { PropertyRepositoryPort } from "../../ports/property-repository";
import type { Clock, IdGenerator } from "../../ports/runtime";
import { PropertyService, type CreatePropertyInput } from "../property.service";

import { PropertyError } from "../../errors/property-error";

class InMemoryPropertyRepository implements PropertyRepositoryPort {
  private readonly properties = new Map<string, Property>();

  async findAll(): Promise<Property[]> {
    return Array.from(this.properties.values()).map((property) => ({
      ...property,
    }));
  }

  async findById(id: string): Promise<Property | null> {
    const property = this.properties.get(id);

    return property ? { ...property } : null;
  }

  async create(property: Property): Promise<void> {
    if (this.properties.has(property.id)) {
      throw new Error("Duplicate property ID.");
    }

    this.properties.set(property.id, { ...property });
  }

  async update(property: Property): Promise<void> {
    if (!this.properties.has(property.id)) {
      throw new Error("Property not found.");
    }

    this.properties.set(property.id, { ...property });
  }
}

describe("PropertyService", () => {
  let repository: InMemoryPropertyRepository;
  let service: PropertyService;
  let currentTime: string;
  let nextId: number;

  const initialTime = "2026-12-05T15:00:00.000Z";
  const updatedTime = "2026-12-06T15:00:00.000Z";

  const validInput: CreatePropertyInput = {
    name: "My Home",
    address: "Test Address",
    purchasePrice: "340000",
    purchaseDate: "2025-12-22",
  };

  beforeEach(() => {
    repository = new InMemoryPropertyRepository();

    currentTime = initialTime;
    nextId = 1;

    const clock: Clock = {
      now: () => currentTime,
    };

    const idGenerator: IdGenerator = {
      generate: () => `property-${nextId++}`,
    };

    service = new PropertyService(repository, idGenerator, clock);
  });

  describe("createProperty", () => {
    it("creates a property with normalized values", async () => {
      const property = await service.createProperty(validInput);

      expect(property).toEqual({
        id: "property-1",
        name: "My Home",
        address: "Test Address",
        purchasePrice: fromCents(34000000),
        purchaseDate: "2025-12-22",
        createdAt: initialTime,
        updatedAt: initialTime,
      });
    });

    it("persists the created property", async () => {
      const property = await service.createProperty(validInput);

      expect(await repository.findById(property.id)).toEqual(property);
    });

    it("trims whitespace from input", async () => {
      const property = await service.createProperty({
        name: "  My Home  ",
        address: "  Test Address  ",
        purchasePrice: " 340000.50 ",
        purchaseDate: " 2025-12-22 ",
      });

      expect(property.name).toBe("My Home");
      expect(property.address).toBe("Test Address");
      expect(property.purchasePrice).toBe(fromCents(34000050));
      expect(property.purchaseDate).toBe("2025-12-22");
    });

    it("supports omitted optional fields", async () => {
      const property = await service.createProperty({
        name: "My Home",
        address: "Test Address",
      });

      expect(property.purchasePrice).toBeNull();
      expect(property.purchaseDate).toBeNull();
    });

    it("normalizes blank optional fields to null", async () => {
      const property = await service.createProperty({
        ...validInput,
        purchasePrice: " ",
        purchaseDate: " ",
      });

      expect(property.purchasePrice).toBeNull();
      expect(property.purchaseDate).toBeNull();
    });

    it("supports explicit null optional fields", async () => {
      const property = await service.createProperty({
        ...validInput,
        purchasePrice: null,
        purchaseDate: null,
      });

      expect(property.purchasePrice).toBeNull();
      expect(property.purchaseDate).toBeNull();
    });

    it("generates distinct property identifiers", async () => {
      const first = await service.createProperty(validInput);
      const second = await service.createProperty(validInput);

      expect(first.id).not.toBe(second.id);
    });

    it("accepts zero purchase price", async () => {
      const property = await service.createProperty({
        ...validInput,
        purchasePrice: "0",
      });

      expect(property.purchasePrice).toBe(fromCents(0));
    });

    it("preserves exact monetary precision", async () => {
      const property = await service.createProperty({
        ...validInput,
        purchasePrice: "340000.99",
      });

      expect(property.purchasePrice).not.toBeNull();

      if (property.purchasePrice !== null) {
        expect(toCents(property.purchasePrice)).toBe(34000099);
      }
    });
  });

  describe("input validation", () => {
    it.each(["", " ", "   "])(
      "rejects empty property name: %s",
      async (name) => {
        await expect(
          service.createProperty({
            ...validInput,
            name,
          }),
        ).rejects.toThrow("Property name is required.");
      },
    );

    it.each(["", " ", "   "])(
      "rejects empty property address: %s",
      async (address) => {
        await expect(
          service.createProperty({
            ...validInput,
            address,
          }),
        ).rejects.toThrow("Property address is required.");
      },
    );

    it("rejects a name longer than 100 characters", async () => {
      await expect(
        service.createProperty({
          ...validInput,
          name: "a".repeat(101),
        }),
      ).rejects.toThrow("Property name must not exceed 100 characters.");
    });

    it("rejects an address longer than 500 characters", async () => {
      await expect(
        service.createProperty({
          ...validInput,
          address: "a".repeat(501),
        }),
      ).rejects.toThrow("Property address must not exceed 500 characters.");
    });

    it("accepts maximum supported text lengths", async () => {
      const property = await service.createProperty({
        ...validInput,
        name: "a".repeat(100),
        address: "b".repeat(500),
      });

      expect(property.name.length).toBe(100);
      expect(property.address.length).toBe(500);
    });

    it("rejects negative purchase price", async () => {
      await expect(
        service.createProperty({
          ...validInput,
          purchasePrice: "-100",
        }),
      ).rejects.toThrow("Purchase price cannot be negative.");
    });

    it.each([
      "abc",
      "$340000",
      "340,000",
      "100.001",
      "1e6",
      "Infinity",
      "999999999999999999999",
    ])("rejects invalid purchase price: %s", async (purchasePrice) => {
      await expect(
        service.createProperty({
          ...validInput,
          purchasePrice,
        }),
      ).rejects.toThrow();
    });

    it.each(["2026-02-29", "2026-13-01", "2026-04-31", "12/22/2025"])(
      "rejects invalid purchase date: %s",
      async (purchaseDate) => {
        await expect(
          service.createProperty({
            ...validInput,
            purchaseDate,
          }),
        ).rejects.toThrow("Purchase date must be a valid YYYY-MM-DD date.");
      },
    );

    it("does not persist invalid input", async () => {
      await expect(
        service.createProperty({
          ...validInput,
          name: "",
        }),
      ).rejects.toThrow();

      expect(await repository.findAll()).toEqual([]);
    });
  });

  describe("getProperties and getProperty", () => {
    it("returns an empty property list initially", async () => {
      expect(await service.getProperties()).toEqual([]);
    });

    it("retrieves all created properties", async () => {
      await service.createProperty(validInput);
      await service.createProperty(validInput);

      expect(await service.getProperties()).toHaveLength(2);
    });

    it("retrieves a property by ID", async () => {
      const property = await service.createProperty(validInput);

      expect(await service.getProperty(property.id)).toEqual(property);
    });

    it("returns null for a missing property", async () => {
      expect(await service.getProperty("missing")).toBeNull();
    });
  });

  describe("updateProperty", () => {
    it("updates and persists property information", async () => {
      const original = await service.createProperty(validInput);

      currentTime = updatedTime;

      const updated = await service.updateProperty(original.id, {
        ...validInput,
        name: "Updated Home",
        purchasePrice: "350000",
      });

      expect(updated.name).toBe("Updated Home");
      expect(updated.purchasePrice).toBe(fromCents(35000000));

      expect(await repository.findById(original.id)).toEqual(updated);
    });

    it("preserves property ID and creation timestamp", async () => {
      const original = await service.createProperty(validInput);

      currentTime = updatedTime;

      const updated = await service.updateProperty(original.id, validInput);

      expect(updated.id).toBe(original.id);
      expect(updated.createdAt).toBe(initialTime);
      expect(updated.updatedAt).toBe(updatedTime);
    });

    it("allows clearing optional fields", async () => {
      const original = await service.createProperty(validInput);

      const updated = await service.updateProperty(original.id, {
        name: original.name,
        address: original.address,
        purchasePrice: null,
        purchaseDate: null,
      });

      expect(updated.purchasePrice).toBeNull();
      expect(updated.purchaseDate).toBeNull();
    });

    it("rejects updating a missing property", async () => {
      await expect(
        service.updateProperty("missing", validInput),
      ).rejects.toThrow("Property not found: missing");
    });

    it("rejects invalid updates without changing stored data", async () => {
      const original = await service.createProperty(validInput);

      await expect(
        service.updateProperty(original.id, {
          ...validInput,
          purchasePrice: "-100",
        }),
      ).rejects.toThrow();

      expect(await repository.findById(original.id)).toEqual(original);
    });
  });

  describe("structured property errors", () => {
    it.each([
      [{ name: "" }, "NAME_REQUIRED"],
      [{ name: "a".repeat(101) }, "NAME_TOO_LONG"],
      [{ address: "" }, "ADDRESS_REQUIRED"],
      [{ address: "a".repeat(501) }, "ADDRESS_TOO_LONG"],
      [{ purchasePrice: "abc" }, "INVALID_PURCHASE_PRICE"],
      [{ purchasePrice: "100.001" }, "INVALID_PURCHASE_PRICE"],
      [{ purchasePrice: "999999999999999999999" }, "INVALID_PURCHASE_PRICE"],
      [{ purchasePrice: "-100" }, "NEGATIVE_PURCHASE_PRICE"],
      [{ purchaseDate: "2026-02-29" }, "INVALID_PURCHASE_DATE"],
    ] as const)(
      "returns a structured error for %j",
      async (overrides, code) => {
        await expect(
          service.createProperty({
            ...validInput,
            ...overrides,
          }),
        ).rejects.toMatchObject({
          name: "PropertyError",
          code,
        });

        expect(await repository.findAll()).toEqual([]);
      },
    );

    it("throws an instance of PropertyError", async () => {
      await expect(
        service.createProperty({
          ...validInput,
          name: "",
        }),
      ).rejects.toBeInstanceOf(PropertyError);
    });

    it("returns a structured missing-property error", async () => {
      await expect(
        service.updateProperty("missing", validInput),
      ).rejects.toMatchObject({
        name: "PropertyError",
        code: "PROPERTY_NOT_FOUND",
        message: "Property not found: missing",
      });
    });

    it("preserves stored data after a structured update error", async () => {
      const original = await service.createProperty(validInput);

      await expect(
        service.updateProperty(original.id, {
          ...validInput,
          purchasePrice: "-100",
        }),
      ).rejects.toMatchObject({
        code: "NEGATIVE_PURCHASE_PRICE",
      });

      expect(await repository.findById(original.id)).toEqual(original);
    });
  });
});
