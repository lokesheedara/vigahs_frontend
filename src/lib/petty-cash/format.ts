// lib/petty-cash/format.ts
//
// Petty-cash field limits, signed-amount display, and exact decimal arithmetic
// for the balance summary. `formatMoney` itself lives in `src/lib/format.ts`
// because every money field in the API shares it.
//
// Money arrives as a Decimal-as-*string*. Anything that adds or compares those
// values here does it on integer cents via BigInt, never on floats, so a total
// shown in the UI matches what the server would compute.

import { formatMoney } from '@/src/lib/format';
import type { PettyCashEntryType } from '@/src/types/petty-cash';

/** Max length the API accepts for a category. */
export const MAX_CATEGORY_LENGTH = 60;

/** Max length the API accepts for a description. */
export const MAX_DESCRIPTION_LENGTH = 500;

/** Max length the API accepts for a reference number. */
export const MAX_REFERENCE_NO_LENGTH = 64;

/** Money is stored to 2 decimal places, so everything scales by 100. */
const SCALE = 2;
const DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/;
// `0n` literals are not available at this project's ES2017 target, so BigInt
// values are constructed via the function instead.
const ZERO = BigInt(0);

/**
 * A decimal string as an integer number of cents, or `null` when the value is
 * blank or not a plain decimal.
 *
 * Digits past the second decimal place are truncated rather than rounded — the
 * API only ever sends two, so this is a guard, not a rounding policy.
 */
function toMinorUnits(value: string | null | undefined): bigint | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  if (trimmed === '' || !DECIMAL_PATTERN.test(trimmed)) return null;

  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [whole, fraction = ''] = unsigned.split('.');
  const scaled = BigInt(whole + fraction.padEnd(SCALE, '0').slice(0, SCALE));
  return negative ? -scaled : scaled;
}

/** Cents back to a canonical decimal string, e.g. `-1250` cents -> `"-12.50"`. */
function fromMinorUnits(minor: bigint): string {
  const negative = minor < ZERO;
  const digits = (negative ? -minor : minor).toString().padStart(SCALE + 1, '0');
  const whole = digits.slice(0, -SCALE);
  const fraction = digits.slice(-SCALE);
  return `${negative ? '-' : ''}${whole}.${fraction}`;
}

/**
 * Exact sum of decimal strings, returned as a decimal string.
 *
 * Values that aren't plain decimals are skipped: a malformed figure from the
 * server should leave the rest of a total readable rather than break the page.
 */
export function sumDecimalStrings(values: Iterable<string | null | undefined>): string {
  let total = ZERO;
  for (const value of values) {
    total += toMinorUnits(value) ?? ZERO;
  }
  return fromMinorUnits(total);
}

/**
 * Whether two decimal strings represent the same amount — `"1200"` equals
 * `"1200.00"`. Used so re-saving an untouched amount doesn't produce a patch.
 *
 * Values that aren't plain decimals fall back to a trimmed string comparison.
 */
export function decimalsEqual(
  a: string | null | undefined,
  b: string | null | undefined
): boolean {
  const left = toMinorUnits(a);
  const right = toMinorUnits(b);
  if (left === null || right === null) return (a ?? '').trim() === (b ?? '').trim();
  return left === right;
}

/** Whether a decimal string is negative (the balance legitimately can be). */
export function isNegativeAmount(value: string | null | undefined): boolean {
  const minor = toMinorUnits(value);
  return minor !== null && minor < ZERO;
}

/** `+1` for a CREDIT (cash in), `-1` for a DEBIT (cash out). */
export function entryTypeSign(entryType: PettyCashEntryType): 1 | -1 {
  return entryType === 'CREDIT' ? 1 : -1;
}

/**
 * A ledger amount with its direction, e.g. `"+S$1,250.00"` / `"-S$300.00"`.
 *
 * `amount` is always positive on the wire — the sign is carried by `entry_type`
 * — so the sign is applied here purely for display.
 */
export function formatSignedAmount(
  entryType: PettyCashEntryType,
  amount: string | null | undefined
): string {
  const formatted = formatMoney(amount);
  if (formatted === '—') return formatted;
  return `${entryTypeSign(entryType) === 1 ? '+' : '-'}${formatted}`;
}

/**
 * Trim a category and collapse its inner whitespace, so `" Fuel  costs "` and
 * `"Fuel costs"` land in the same bucket. The category filter is an exact match
 * server-side, which only works if what we store is consistent.
 */
export function normalizeCategory(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}
