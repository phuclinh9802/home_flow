import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "react-native-reanimated";

import { HomeFlowMotion } from "@/constants/homeflow-motion";

import { fromCents, toCents, type Money } from "@/domain/value-objects/money";

import {
    interpolateFinancialTotals,
    type FinancialTransitionTotals,
} from "@/features/finance/utils/financial-totals-transition";

type AnimatedFinancialTotals = Readonly<{
  cashInflow: Money;
  cashOutflow: Money;
  netCashOutflow: Money;
}>;

export function useAnimatedFinancialTotals(
  cashInflow: Money,
  cashOutflow: Money,
  duration: number = HomeFlowMotion.duration.counter,
): AnimatedFinancialTotals {
  const reduceMotion = useReducedMotion();

  const targetInflow = toCents(cashInflow);
  const targetOutflow = toCents(cashOutflow);

  const [displayed, setDisplayed] = useState<FinancialTransitionTotals>(() => ({
    cashInflow: targetInflow,
    cashOutflow: targetOutflow,
    netCashOutflow: targetOutflow - targetInflow,
  }));

  const current = useRef(displayed);

  useEffect(() => {
    const target: FinancialTransitionTotals = {
      cashInflow: targetInflow,
      cashOutflow: targetOutflow,
      netCashOutflow: targetOutflow - targetInflow,
    };

    const start = current.current;

    let frameId: number;
    let startTime: number | null = null;

    function update(timestamp: number): void {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress =
        reduceMotion || duration <= 0
          ? 1
          : Math.min((timestamp - startTime) / duration, 1);

      const easedProgress = 1 - Math.pow(1 - progress, 3);

      const next = interpolateFinancialTotals(start, target, easedProgress);

      current.current = next;
      setDisplayed(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(update);
      }
    }

    if (
      start.cashInflow === target.cashInflow &&
      start.cashOutflow === target.cashOutflow
    ) {
      return;
    }

    frameId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [targetInflow, targetOutflow, duration, reduceMotion]);

  const visible =
    reduceMotion || duration <= 0
      ? {
          cashInflow: targetInflow,
          cashOutflow: targetOutflow,
          netCashOutflow: targetOutflow - targetInflow,
        }
      : displayed;

  return {
    cashInflow: fromCents(visible.cashInflow),
    cashOutflow: fromCents(visible.cashOutflow),
    netCashOutflow: fromCents(visible.netCashOutflow),
  };
}
