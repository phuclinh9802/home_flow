import type { FinancialPeriodDashboard } from "@/application/services/financial-dashboard.service";

const DEFAULT_CACHE_LIMIT = 12;

export function createFinancialDashboardCacheKey(
  propertyId: string,
  periodKey: string,
): string {
  return JSON.stringify([propertyId, periodKey]);
}

export class FinancialDashboardCache {
  private readonly entries = new Map<string, FinancialPeriodDashboard>();

  constructor(private readonly maxEntries: number = DEFAULT_CACHE_LIMIT) {
    if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) {
      throw new Error("Cache limit must be a positive integer.");
    }
  }

  get size(): number {
    return this.entries.size;
  }

  get(key: string): FinancialPeriodDashboard | undefined {
    const entry = this.entries.get(key);

    if (entry === undefined) {
      return undefined;
    }

    // Move the accessed entry to the end.
    // It becomes the most recently used entry.
    this.entries.delete(key);
    this.entries.set(key, entry);

    return entry;
  }

  peek(key: string): FinancialPeriodDashboard | undefined {
    return this.entries.get(key);
  }

  set(key: string, dashboard: FinancialPeriodDashboard): void {
    this.entries.delete(key);
    this.entries.set(key, dashboard);

    while (this.entries.size > this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;

      if (oldestKey === undefined) {
        break;
      }

      this.entries.delete(oldestKey);
    }
  }

  delete(key: string): void {
    this.entries.delete(key);
  }

  clear(): void {
    this.entries.clear();
  }
}
