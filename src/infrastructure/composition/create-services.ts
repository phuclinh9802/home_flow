import type { SQLiteDatabase } from "expo-sqlite";

import { FinancialDashboardService } from "@/application/services/financial-dashboard.service";

import { LanguagePreferenceService } from "@/application/services/language-preference.service";

import { PropertyService } from "@/application/services/property.service";

import { TransactionService } from "@/application/services/transaction.service";

import { AppSettingsRepository } from "@/data/repositories/app-settings.repository";

import { CategoryRepository } from "@/data/repositories/category.repository";

import { PropertyRepository } from "@/data/repositories/property.repository";

import { TransactionRepository } from "@/data/repositories/transaction.repository";

import { ExpoIdGenerator } from "../runtime/expo-id-generator";

import { SystemClock } from "../runtime/system-clock";

export function createServices(db: SQLiteDatabase) {
  const idGenerator = new ExpoIdGenerator();
  const clock = new SystemClock();

  const propertyRepository =
    new PropertyRepository(db);

  const categoryRepository =
    new CategoryRepository(db);

  const transactionRepository =
    new TransactionRepository(db);

  const appSettingsRepository =
    new AppSettingsRepository(db);

  const propertyService = new PropertyService(
    propertyRepository,
    idGenerator,
    clock,
  );

  const transactionService = new TransactionService(
    transactionRepository,
    propertyRepository,
    categoryRepository,
    idGenerator,
    clock,
  );

  const financialDashboardService =
    new FinancialDashboardService(
      transactionService,
    );

  const languagePreferenceService =
    new LanguagePreferenceService(
      appSettingsRepository,
      clock,
    );

  return {
    propertyService,
    transactionService,
    financialDashboardService,
    languagePreferenceService,
  };
}

export type AppServices =
  ReturnType<typeof createServices>;