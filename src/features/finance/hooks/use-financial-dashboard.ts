
import {
    useCallback,
    useState,
} from "react";

import { useFocusEffect } from "expo-router";

import type { FinancialDashboard } from "@/application/services/financial-dashboard.service";

import { getLocalMonth } from "@/domain/utils/local-calendar";

import { useAppServices } from "@/hooks/use-app-services";

export type FinancialDashboardState =
  | {
      status: "idle";
    }
  | {
      status: "loading";
    }
  | {
      status: "ready";
      data: FinancialDashboard;
    }
  | {
      status: "error";
      message: string;
    };

type DashboardRequest = {
  propertyId: string;
  month: string;
  revision: number;
};

type DashboardResult = {
  request: DashboardRequest;
  state: FinancialDashboardState;
};

export function useFinancialDashboard(
  propertyId: string | null,
  selectedMonth?: string,
) {
  const { financialDashboardService } =
    useAppServices();

  const [revision, setRevision] = useState(0);

  const [result, setResult] =
    useState<DashboardResult | null>(null);

  const month =
    selectedMonth ?? getLocalMonth();

  const refresh = useCallback(() => {
    setRevision((current) => current + 1);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (propertyId === null) {
        return;
      }

      let isActive = true;

      const request: DashboardRequest = {
        propertyId,
        month,
        revision,
      };

      setResult({
        request,
        state: { status: "loading" },
      });

      async function loadDashboard() {
        try {
          const data =
            await financialDashboardService
              .getDashboard(
                request.propertyId,
                request.month,
              );

          if (!isActive) {
            return;
          }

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
              "[HomeFlow] Financial dashboard load failed",
              error,
            );
          }

          setResult({
            request,
            state: {
              status: "error",
              message:
                "Unable to load your financial records.",
            },
          });
        }
      }

      void loadDashboard();

      return () => {
        isActive = false;
      };
    }, [
      propertyId,
      month,
      revision,
      financialDashboardService,
    ]),
  );

  let state: FinancialDashboardState;

  if (propertyId === null) {
    state = { status: "idle" };
  } else if (
    result === null ||
    result.request.propertyId !== propertyId ||
    result.request.month !== month ||
    result.request.revision !== revision
  ) {
    state = { status: "loading" };
  } else {
    state = result.state;
  }

  return {
    state,
    month,
    refresh,
  };
}
