
declare const moneyBrand: unique symbol;

export type Money = number & {
  readonly [moneyBrand]: true;
};

export function fromCents(cents: number): Money {
  if (!Number.isSafeInteger(cents)) {
    throw new Error("Money must be a safe integer in cents.");
  }

  return cents as Money;
}

export function fromDollars(dollars: string): Money {
  const normalized = dollars.trim();

  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error("Invalid monetary amount.");
  }

  const negative = normalized.startsWith("-");
  const unsigned = negative
    ? normalized.slice(1)
    : normalized;

  const [whole, fraction = ""] = unsigned.split(".");

  const cents =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, "0"));

  return fromCents(negative ? -cents : cents);
}

export function toCents(money: Money): number {
  return money;
}

export function addMoney(a: Money, b: Money): Money {
  return fromCents(a + b);
}

export function subtractMoney(a: Money, b: Money): Money {
  return fromCents(a - b);
}

export function formatMoney(money: Money): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(money / 100);
}

export const ZERO_MONEY = fromCents(0);
