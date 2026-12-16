// One place for how money, percentages and dates look, so every page shows
// them the same way. Safe to import from client components.

export const CURRENCY = "USD";
const LOCALE = "en-US";

const money = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
});

// Always shows the sign, for transaction amounts: "+$1,200.00", "-$45.00".
const signedMoney = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  signDisplay: "exceptZero",
});

// Short form for chart axes: "$1.2K".
const compactMoney = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  notation: "compact",
  maximumFractionDigits: 1,
});

const shortDate = new Intl.DateTimeFormat(LOCALE, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

// Accepts the strings Prisma Decimals arrive as, e.g. "-45.5".
export function formatMoney(value: number | string) {
  return money.format(Number(value));
}

export function formatSignedMoney(value: number | string) {
  return signedMoney.format(Number(value));
}

export function formatCompactMoney(value: number) {
  return compactMoney.format(value);
}

export function formatDate(value: string | Date) {
  return shortDate.format(new Date(value));
}
