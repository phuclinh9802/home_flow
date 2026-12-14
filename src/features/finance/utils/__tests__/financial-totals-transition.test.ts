import { describe, expect, it } from "@jest/globals";

import {
    interpolateFinancialTotals,
    type FinancialTransitionTotals,
} from "../financial-totals-transition";

const FROM: FinancialTransitionTotals = {
  cashInflow: 100000,
  cashOutflow: 125100,
  netCashOutflow: 25100,
};

const TO: FinancialTransitionTotals = {
  cashInflow: 350000,
  cashOutflow: 380600,
  netCashOutflow: 30600,
};

describe("interpolateFinancialTotals", () => {
  it("returns exact starting totals", () => {
    expect(interpolateFinancialTotals(FROM, TO, 0)).toEqual(FROM);
  });

  it("returns exact ending totals", () => {
    expect(interpolateFinancialTotals(FROM, TO, 1)).toEqual(TO);
  });

  it("interpolates the midpoint", () => {
    expect(interpolateFinancialTotals(FROM, TO, 0.5)).toEqual({
      cashInflow: 225000,
      cashOutflow: 252850,
      netCashOutflow: 27850,
    });
  });

  it("clamps progress below zero", () => {
    expect(interpolateFinancialTotals(FROM, TO, -1)).toEqual(FROM);
  });

  it("clamps progress above one", () => {
    expect(interpolateFinancialTotals(FROM, TO, 2)).toEqual(TO);
  });

  it("maintains integer cents throughout animation", () => {
    for (let frame = 0; frame <= 120; frame++) {
      const result = interpolateFinancialTotals(FROM, TO, frame / 120);

      expect(Number.isInteger(result.cashInflow)).toBe(true);

      expect(Number.isInteger(result.cashOutflow)).toBe(true);

      expect(Number.isInteger(result.netCashOutflow)).toBe(true);
    }
  });

  it("maintains the cash flow identity at every frame", () => {
    for (let frame = 0; frame <= 120; frame++) {
      const result = interpolateFinancialTotals(FROM, TO, frame / 120);

      expect(result.netCashOutflow).toBe(
        result.cashOutflow - result.cashInflow,
      );
    }
  });

  it("keeps net outflow equal to outflow with zero inflow", () => {
    const from = {
      cashInflow: 0,
      cashOutflow: 25100,
      netCashOutflow: 25100,
    };

    const to = {
      cashInflow: 0,
      cashOutflow: 30600,
      netCashOutflow: 30600,
    };

    for (let frame = 0; frame <= 120; frame++) {
      const result = interpolateFinancialTotals(from, to, frame / 120);

      expect(result.cashInflow).toBe(0);

      expect(result.netCashOutflow).toBe(result.cashOutflow);
    }
  });

  it("supports transitions into positive cash flow", () => {
    const result = interpolateFinancialTotals(
      FROM,
      {
        cashInflow: 200000,
        cashOutflow: 100000,
        netCashOutflow: -100000,
      },
      1,
    );

    expect(result.netCashOutflow).toBe(-100000);
  });

  it("supports decreasing financial amounts", () => {
    expect(interpolateFinancialTotals(TO, FROM, 0.5)).toEqual({
      cashInflow: 225000,
      cashOutflow: 252850,
      netCashOutflow: 27850,
    });
  });

  it("supports restarting from an interrupted transition", () => {
    const interrupted = interpolateFinancialTotals(FROM, TO, 0.35);

    expect(interpolateFinancialTotals(interrupted, FROM, 0)).toEqual(
      interrupted,
    );

    expect(interpolateFinancialTotals(interrupted, FROM, 1)).toEqual(FROM);
  });

  it("does not mutate its inputs", () => {
    const from = Object.freeze({ ...FROM });
    const to = Object.freeze({ ...TO });

    interpolateFinancialTotals(from, to, 0.5);

    expect(from).toEqual(FROM);
    expect(to).toEqual(TO);
  });
});
