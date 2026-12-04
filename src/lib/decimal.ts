// lib/decimal.ts
//
// Exact arithmetic on money as Decimal-as-string (the API sends `"1250.00"`).
// Everything here works on integer cents via BigInt — never floats — so a
// total or a preview shown in the UI matches what the server computes.

/** Money is stored to 2 decimal places, so everything scales by 100. */
const SCALE = 2;
const DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/;
/** What a money input may hold: digits, optionally up to 2 decimal places. */
const MONEY_INPUT_PATTERN = /^\d+(\.\d{1,2})?$/;
// `0n` literals are not available at this project's ES2017 target.
const ZERO = BigInt(0);

/**
 * A decimal string as integer cents, or `null` when blank or not a plain
 * decimal. Digits past the second place are truncated (the API sends two).
 */
export function toMinorUnits(value: string | null | undefined): bigint | null {
  const trimmed = (value ?? '').trim();
  if (!DECIMAL_PATTERN.test(trimmed)) return null;

  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [whole, fraction = ''] = unsigned.split('.');
  const scaled = BigInt(whole + fraction.padEnd(SCALE, '0').slice(0, SCALE));
  return negative ? -scaled : scaled;
}

/** Cents back to a canonical decimal string, e.g. `-1250` -> `"-12.50"`. */
export function fromMinorUnits(minor: bigint): string {
  const negative = minor < ZERO;
  const digits = (negative ? -minor : minor).toString().padStart(SCALE + 1, '0');
  const sign = negative ? '-' : '';
  return `${sign}${digits.slice(0, -SCALE)}.${digits.slice(-SCALE)}`;
}

/** Whether a typed value is a valid non-negative money amount (≤ 2 dp). */
export function isMoneyInput(value: string): boolean {
  return MONEY_INPUT_PATTERN.test(value.trim());
}

/** Exact sum of decimal strings; malformed values are skipped. */
export function sumDecimals(values: Iterable<string | null | undefined>): string {
  let total = ZERO;
  for (const value of values) {
    total += toMinorUnits(value) ?? ZERO;
  }
  return fromMinorUnits(total);
}

/** `a - b` as a decimal string, or `null` when either side isn't a decimal. */
export function subtractDecimals(
  a: string | null | undefined,
  b: string | null | undefined
): string | null {
  const left = toMinorUnits(a);
  const right = toMinorUnits(b);
  if (left === null || right === null) return null;
  return fromMinorUnits(left - right);
}

/** -1 / 0 / 1 like a comparator, or `null` when either side isn't a decimal. */
export function compareDecimals(
  a: string | null | undefined,
  b: string | null | undefined
): -1 | 0 | 1 | null {
  const left = toMinorUnits(a);
  const right = toMinorUnits(b);
  if (left === null || right === null) return null;
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

/** Whether two decimal strings are the same amount (`"12"` equals `"12.00"`). */
export function decimalsEqual(
  a: string | null | undefined,
  b: string | null | undefined
): boolean {
  return compareDecimals(a, b) === 0;
}

/**
 * A decimal string as a JS number — for *visual* scale only (bar heights).
 * Never feed the result back into money that is displayed or sent.
 */
export function decimalToNumber(value: string | null | undefined): number {
  const minor = toMinorUnits(value);
  return minor === null ? 0 : Number(minor) / 10 ** SCALE;
}
