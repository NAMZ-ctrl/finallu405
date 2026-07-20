export type CurrencyCode = "NGN" | "USD" | "GBP";

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  NGN: "₦",
  USD: "$",
  GBP: "£",
};

// Approximate static rates relative to NGN (your DB's stored currency).
// These drift over time — for production-accurate conversion, swap this
// for a live rate fetched from an API (e.g. exchangerate.host) and cached.
export const STATIC_RATES_FROM_NGN: Record<CurrencyCode, number> = {
  NGN: 1,
  USD: 1 / 1600, // ~1,600 NGN per USD
  GBP: 1 / 2000, // ~2,000 NGN per GBP
};

export function convertFromNgn(amountInNgn: number, target: CurrencyCode, rates = STATIC_RATES_FROM_NGN): number {
  return amountInNgn * rates[target];
}

export function formatMoney(amountInNgn: number, currency: CurrencyCode, rates = STATIC_RATES_FROM_NGN): string {
  const converted = convertFromNgn(amountInNgn, currency, rates);
  return `${CURRENCY_SYMBOLS[currency]}${converted.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}