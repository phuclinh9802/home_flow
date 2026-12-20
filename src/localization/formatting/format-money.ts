import { toCents, type Money } from "@/domain/value-objects/money";

const MAX_CACHED_FORMATTERS = 16;

const formatterCache = new Map<string, Intl.NumberFormat>();

function getMoneyFormatter(
  locale: string,
  currency: string,
): Intl.NumberFormat {
  const key = JSON.stringify([locale, currency]);

  const cached = formatterCache.get(key);

  if (cached) {
    formatterCache.delete(key);
    formatterCache.set(key, cached);

    return cached;
  }

  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  });

  formatterCache.set(key, formatter);

  if (formatterCache.size > MAX_CACHED_FORMATTERS) {
    const oldestKey = formatterCache.keys().next().value;

    if (oldestKey !== undefined) {
      formatterCache.delete(oldestKey);
    }
  }

  return formatter;
}

export function formatLocalizedMoney(
  amount: Money,
  locale: string,
  currency: string = "USD",
): string {
  return getMoneyFormatter(locale, currency).format(toCents(amount) / 100);
}
