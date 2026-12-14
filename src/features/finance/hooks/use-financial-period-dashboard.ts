import { useCallback, useEffect, useMemo, useState } from "react";

import { useFocusEffect, useIsFocused } from "expo-router";

import type { FinancialPeriodDashboard } from "@/application/services/financial-dashboard.service";

import type {
    FinancialPeriodKind,
    FinancialPeriodSelection,
} from "@/domain/models/financial-period";

import { getLocalDate, getLocalMonth } from "@/domain/utils/local-calendar";

import {
    createFinancialDashboardCacheKey,
    FinancialDashboardCache,
} from "@/features/finance/utils/financial-dashboard-cache";

import { useAppServices } from "@/hooks/use-app-services";

export type FinancialPeriodDashboardState =
  | {
      status: "idle";
    }
  | {
      status: "loading";
    }
  | {
      status: "ready";
      data: FinancialPeriodDashboard;
    }
  | {
      status: "error";
      message: string;
    };

type DashboardRequest = {
  readonly propertyId: string;
  readonly periodKey: string;
  readonly revision: number;
};

type DashboardResult = {
  readonly request: DashboardRequest;
  readonly state: FinancialPeriodDashboardState;
};

function createPeriodSelection(
  kind: FinancialPeriodKind,
  month: string,
  referenceDate: string,
): FinancialPeriodSelection {
  switch (kind) {
    case "month":
    case "three-months":
    case "six-months":
      return {
        kind,
        month,
      };

    case "year-to-date":
      return {
        kind,
        referenceDate,
      };

    case "all-time":
      return {
        kind,
      };
  }
}

export function useFinancialPeriodDashboard(
  propertyId: string | null,
  kind: FinancialPeriodKind = "month",
  selectedMonth?: string,
) {
  const { financialDashboardService } = useAppServices();

  const isFocused = useIsFocused();

  const [cache] = useState(() => new FinancialDashboardCache());

  const [revision, setRevision] = useState(0);

  const [result, setResult] = useState<DashboardResult | null>(null);

  const [refreshError, setRefreshError] = useState<{
    cacheKey: string;
    revision: number;
    message: string;
  } | null>(null);

  const month = selectedMonth ?? getLocalMonth();

  const referenceDate = getLocalDate();

  const selectionMonth =
    kind === "month" || kind === "three-months" || kind === "six-months"
      ? month
      : "";

  const selectionReferenceDate = kind === "year-to-date" ? referenceDate : "";

  const selection = useMemo(
    () => createPeriodSelection(kind, selectionMonth, selectionReferenceDate),
    [kind, selectionMonth, selectionReferenceDate],
  );

  const periodKey = JSON.stringify(selection);

  const cacheKey =
    propertyId === null
      ? null
      : createFinancialDashboardCacheKey(propertyId, periodKey);

  // Invalidate cached results when the property
  // or application service changes.
  useEffect(() => {
    cache.clear();
  }, [cache, propertyId, financialDashboardService]);

  // Invalidate when leaving Money.
  // Returning from transaction mutations will
  // therefore retrieve fresh financial records.
  useFocusEffect(
    useCallback(() => {
      return () => {
        cache.clear();
        setResult(null);
      };
    }, [cache]),
  );
  const refresh = useCallback(() => {
    setRefreshError(null);
    setResult(null);
    setRevision((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!isFocused || propertyId === null || cacheKey === null) {
      return;
    }

    let isActive = true;

    const request: DashboardRequest = {
      propertyId,
      periodKey,
      revision,
    };

    const requestCacheKey = cacheKey;

    // Update the LRU usage order for this period.
    cache.get(requestCacheKey);

    async function loadDashboard() {
      try {
        const data = await financialDashboardService.getDashboardByPeriod(
          request.propertyId,
          selection,
        );

        if (!isActive) {
          return;
        }

        cache.set(requestCacheKey, data);

        setResult({
          request,
          state: {
            status: "ready",
            data,
          },
        });
      } catch (error) {
        if (!isActive) {
          return;
        }

        if (__DEV__) {
          console.warn(
            "[HomeFlow] Financial period dashboard load failed",
            error,
          );
        }

        const cachedDashboard = cache.peek(requestCacheKey);

        if (cachedDashboard !== undefined) {
          setRefreshError({
            cacheKey: requestCacheKey,
            revision,
            message: "Unable to refresh. Showing last loaded records.",
          });

          setResult({
            request,
            state: {
              status: "ready",
              data: cachedDashboard,
            },
          });

          return;
        }

        setResult({
          request,
          state: {
            status: "error",
            message: "Unable to load your financial records.",
          },
        });
      }
    }

    void loadDashboard();

    return () => {
      isActive = false;
    };
  }, [
    cache,
    cacheKey,
    isFocused,
    propertyId,
    periodKey,
    selection,
    revision,
    financialDashboardService,
  ]);

  let state: FinancialPeriodDashboardState;

  if (propertyId === null) {
    state = {
      status: "idle",
    };
  } else if (
    result !== null &&
    result.request.propertyId === propertyId &&
    result.request.periodKey === periodKey &&
    result.request.revision === revision
  ) {
    state = result.state;
  } else {
    const cachedDashboard =
      cacheKey === null || !isFocused ? undefined : cache.peek(cacheKey);

    state =
      cachedDashboard !== undefined
        ? {
            status: "ready",
            data: cachedDashboard,
          }
        : {
            status: "loading",
          };
  }

  const isCurrentRequestComplete =
    result !== null &&
    result.request.propertyId === propertyId &&
    result.request.periodKey === periodKey &&
    result.request.revision === revision &&
    (result.state.status === "ready" || result.state.status === "error");

  return {
    state,
    month,
    selection,
    periodKey,
    refresh,
    refreshError:
      isFocused &&
      refreshError?.cacheKey === cacheKey &&
      refreshError.revision === revision
        ? refreshError.message
        : null,
    isRefreshing: propertyId !== null && isFocused && !isCurrentRequestComplete,
  };
}
