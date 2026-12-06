import type { SQLiteDatabase } from "expo-sqlite";

import { PropertyService } from "@/application/services/property.service";
import { PropertyRepository } from "@/data/repositories/property.repository";

import { ExpoIdGenerator } from "../runtime/expo-id-generator";
import { SystemClock } from "../runtime/system-clock";

export function createServices(db: SQLiteDatabase) {
  const idGenerator = new ExpoIdGenerator();
  const clock = new SystemClock();

  const propertyRepository = new PropertyRepository(db);

  const propertyService = new PropertyService(
    propertyRepository,
    idGenerator,
    clock,
  );

  return {
    propertyService,
  };
}

export type AppServices = ReturnType<typeof createServices>;
