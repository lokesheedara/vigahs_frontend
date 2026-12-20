// lib/currency.ts
//
// Currencies a branch can keep its books in. Mirrors the backend `Currency`
// enum. Each branch has one; amounts are shown in the currency of the branch
// they belong to.

export const CURRENCIES = [
  { code: "SGD", name: "Singapore dollar", symbol: "S$" },
  { code: "MYR", name: "Malaysian ringgit", symbol: "RM" },
  { code: "IDR", name: "Indonesian rupiah", symbol: "Rp" },
  { code: "INR", name: "Indian rupee", symbol: "₹" },
  { code: "USD", name: "US dollar", symbol: "US$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British pound", symbol: "£" },
  { code: "AUD", name: "Australian dollar", symbol: "A$" },
  { code: "AED", name: "UAE dirham", symbol: "AED " },
  { code: "CNY", name: "Chinese yuan", symbol: "CN¥" },
  { code: "HKD", name: "Hong Kong dollar", symbol: "HK$" },
  { code: "PHP", name: "Philippine peso", symbol: "₱" },
  { code: "THB", name: "Thai baht", symbol: "฿" },
  { code: "VND", name: "Vietnamese dong", symbol: "₫" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

/** What every branch used before branches had their own currency. */
export const DEFAULT_CURRENCY: CurrencyCode = "SGD";

const SYMBOLS = new Map<string, string>(CURRENCIES.map((c) => [c.code, c.symbol]));

/**
 * The symbol shown for a currency. `Intl` prints a bare "$" for several
 * dollars, so each currency carries an unambiguous symbol of its own.
 */
export function currencySymbol(code: string): string {
  return SYMBOLS.get(code) ?? `${code} `;
}

/** Options for a currency `<Select>`: "SGD · Singapore dollar (S$)". */
export const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({
  value: c.code,
  label: `${c.code} · ${c.name} (${c.symbol.trim()})`,
}));
