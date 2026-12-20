export function formatLocalizedNumber(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatLocalizedPercentage(
  ratio: number,
  locale: string,
  fractionDigits: number = 1,
): string {
  return formatLocalizedNumber(ratio, locale, {
    style: "percent",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}
