import { describe, expect, it } from "@jest/globals";

import type { FinancialPeriodDashboard } from "@/application/services/financial-dashboard.service";

import { calculateFinancialRangeSummary } from "@/domain/services/financial-summary";

import { resolveFinancialPeriod } from "@/domain/utils/financial-period";

import {
    createFinancialDashboardCacheKey,
    FinancialDashboardCache,
} from "../financial-dashboard-cache";

function makeDashboard(
  propertyId = "property-1",
  month = "2026-12",
): FinancialPeriodDashboard {
  const period = resolveFinancialPeriod({
    kind: "month",
    month,
  });

  return {
    period,
    summary: calculateFinancialRangeSummary(propertyId, period.range, [], []),
    transactions: [],
    recentTransactions: [],
  };
}

describe("FinancialDashboardCache", () => {
  it("starts empty", () => {
    const cache = new FinancialDashboardCache();

    expect(cache.size).toBe(0);
  });

  it("returns undefined for a missing entry", () => {
    const cache = new FinancialDashboardCache();

    expect(cache.get("missing")).toBeUndefined();
  });

  it("stores and retrieves a dashboard", () => {
    const cache = new FinancialDashboardCache();

    const dashboard = makeDashboard();

    cache.set("1M", dashboard);

    expect(cache.get("1M")).toBe(dashboard);
    expect(cache.size).toBe(1);
  });

  it("replaces an existing dashboard", () => {
    const cache = new FinancialDashboardCache();

    const original = makeDashboard();

    const updated = makeDashboard("property-1", "2026-11");

    cache.set("1M", original);
    cache.set("1M", updated);

    expect(cache.get("1M")).toBe(updated);
    expect(cache.size).toBe(1);
  });

  it("evicts the least recently used entry", () => {
    const cache = new FinancialDashboardCache(2);

    cache.set("1M", makeDashboard());
    cache.set("3M", makeDashboard());
    cache.set("6M", makeDashboard());

    expect(cache.get("1M")).toBeUndefined();
    expect(cache.get("3M")).toBeDefined();
    expect(cache.get("6M")).toBeDefined();
    expect(cache.size).toBe(2);
  });

  it("updates usage order when reading an entry", () => {
    const cache = new FinancialDashboardCache(2);

    cache.set("1M", makeDashboard());
    cache.set("3M", makeDashboard());

    cache.get("1M");

    cache.set("6M", makeDashboard());

    expect(cache.get("3M")).toBeUndefined();
    expect(cache.get("1M")).toBeDefined();
    expect(cache.get("6M")).toBeDefined();
  });

  it("does not update usage order when peeking", () => {
    const cache = new FinancialDashboardCache(2);

    cache.set("1M", makeDashboard());
    cache.set("3M", makeDashboard());

    expect(cache.peek("1M")).toBeDefined();

    cache.set("6M", makeDashboard());

    expect(cache.peek("1M")).toBeUndefined();
    expect(cache.peek("3M")).toBeDefined();
  });

  it("updates usage order when replacing an entry", () => {
    const cache = new FinancialDashboardCache(2);

    cache.set("1M", makeDashboard());
    cache.set("3M", makeDashboard());

    cache.set("1M", makeDashboard());
    cache.set("6M", makeDashboard());

    expect(cache.peek("3M")).toBeUndefined();
    expect(cache.peek("1M")).toBeDefined();
  });

  it("supports a cache capacity of one", () => {
    const cache = new FinancialDashboardCache(1);

    cache.set("1M", makeDashboard());
    cache.set("3M", makeDashboard());

    expect(cache.size).toBe(1);
    expect(cache.peek("1M")).toBeUndefined();
    expect(cache.peek("3M")).toBeDefined();
  });

  it("deletes a specific entry", () => {
    const cache = new FinancialDashboardCache();

    cache.set("1M", makeDashboard());
    cache.set("3M", makeDashboard());

    cache.delete("1M");

    expect(cache.peek("1M")).toBeUndefined();
    expect(cache.peek("3M")).toBeDefined();
    expect(cache.size).toBe(1);
  });

  it("clears all entries", () => {
    const cache = new FinancialDashboardCache();

    cache.set("1M", makeDashboard());
    cache.set("3M", makeDashboard());

    cache.clear();

    expect(cache.size).toBe(0);
    expect(cache.peek("1M")).toBeUndefined();
    expect(cache.peek("3M")).toBeUndefined();
  });

  it("enforces the default cache capacity", () => {
    const cache = new FinancialDashboardCache();

    for (let index = 0; index < 20; index++) {
      cache.set(`period-${index}`, makeDashboard());
    }

    expect(cache.size).toBe(12);
    expect(cache.peek("period-0")).toBeUndefined();
    expect(cache.peek("period-7")).toBeUndefined();
    expect(cache.peek("period-8")).toBeDefined();
    expect(cache.peek("period-19")).toBeDefined();
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid cache capacity %s",
    (limit) => {
      expect(() => new FinancialDashboardCache(limit)).toThrow(
        "Cache limit must be a positive integer.",
      );
    },
  );
});

describe("createFinancialDashboardCacheKey", () => {
  it("produces stable keys", () => {
    expect(
      createFinancialDashboardCacheKey("property-1", "month:2026-12"),
    ).toBe(createFinancialDashboardCacheKey("property-1", "month:2026-12"));
  });

  it("isolates different properties", () => {
    expect(createFinancialDashboardCacheKey("property-1", "1M")).not.toBe(
      createFinancialDashboardCacheKey("property-2", "1M"),
    );
  });

  it("isolates different periods", () => {
    expect(createFinancialDashboardCacheKey("property-1", "1M")).not.toBe(
      createFinancialDashboardCacheKey("property-1", "3M"),
    );
  });

  it("isolates different historical months", () => {
    expect(
      createFinancialDashboardCacheKey("property-1", "month:2026-11"),
    ).not.toBe(createFinancialDashboardCacheKey("property-1", "month:2026-12"));
  });

  it("avoids delimiter-based key collisions", () => {
    expect(createFinancialDashboardCacheKey("a:b", "c")).not.toBe(
      createFinancialDashboardCacheKey("a", "b:c"),
    );
  });

  it("keeps cached dashboards isolated by property", () => {
    const cache = new FinancialDashboardCache();

    const first = makeDashboard("property-1");
    const second = makeDashboard("property-2");

    const firstKey = createFinancialDashboardCacheKey("property-1", "1M");

    const secondKey = createFinancialDashboardCacheKey("property-2", "1M");

    cache.set(firstKey, first);
    cache.set(secondKey, second);

    expect(cache.get(firstKey)).toBe(first);
    expect(cache.get(secondKey)).toBe(second);
  });
});
