
export function getLocalDate(
  date: Date = new Date(),
): string {
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date.");
  }

  const year = String(
    date.getFullYear(),
  ).padStart(4, "0");

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getLocalMonth(
  date: Date = new Date(),
): string {
  return getLocalDate(date).slice(0, 7);
}
