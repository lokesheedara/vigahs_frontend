// format.test.ts — exact decimal arithmetic and signed-amount display.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';

import {
  decimalsEqual,
  entryTypeSign,
  formatSignedAmount,
  isNegativeAmount,
  normalizeCategory,
  sumDecimalStrings,
} from './format';

describe('sumDecimalStrings', () => {
  it('adds decimal strings exactly, returning 2 decimal places', () => {
    expect(sumDecimalStrings(['1250.50', '10000.00'])).toBe('11250.50');
    expect(sumDecimalStrings(['5000', '0.5'])).toBe('5000.50');
    expect(sumDecimalStrings([])).toBe('0.00');
  });

  it('avoids the float error a naive sum would introduce', () => {
    // 0.1 + 0.2 is 0.30000000000000004 in binary floating point.
    expect(sumDecimalStrings(['0.10', '0.20'])).toBe('0.30');
    // A total a double can no longer represent to the paisa.
    expect(sumDecimalStrings(['99999999999999.99', '0.01'])).toBe('100000000000000.00');
  });

  it('handles negative balances, which the API can legitimately return', () => {
    expect(sumDecimalStrings(['-500.25', '100.00'])).toBe('-400.25');
    expect(sumDecimalStrings(['-500.00', '500.00'])).toBe('0.00');
  });

  it('skips values that are not plain decimals rather than breaking the total', () => {
    expect(sumDecimalStrings(['100.00', null, undefined, '', 'abc'])).toBe('100.00');
  });

  it('matches an exact integer-paisa sum for any list of amounts', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: -100_000_000, max: 100_000_000 }), { maxLength: 40 }),
        (paisaValues) => {
          const amounts = paisaValues.map((paisa) => {
            const negative = paisa < 0;
            const digits = String(Math.abs(paisa)).padStart(3, '0');
            return `${negative ? '-' : ''}${digits.slice(0, -2)}.${digits.slice(-2)}`;
          });
          const expectedPaisa = paisaValues.reduce((sum, value) => sum + value, 0);

          // Round-trip the result back to paisa and compare as integers.
          const total = sumDecimalStrings(amounts);
          const [whole, fraction] = total.replace('-', '').split('.');
          const actualPaisa =
            (total.startsWith('-') ? -1 : 1) * (Number(whole) * 100 + Number(fraction));

          expect(actualPaisa).toBe(expectedPaisa);
        },
      ),
    );
  });
});

describe('decimalsEqual', () => {
  it('compares by value, not by string', () => {
    expect(decimalsEqual('1200', '1200.00')).toBe(true);
    expect(decimalsEqual('1200.5', '1200.50')).toBe(true);
    expect(decimalsEqual('1200.50', '1200.51')).toBe(false);
  });

  it('falls back to a trimmed string comparison for non-decimals', () => {
    expect(decimalsEqual('', '')).toBe(true);
    expect(decimalsEqual(null, undefined)).toBe(true);
    expect(decimalsEqual('1200.00', null)).toBe(false);
  });
});

describe('isNegativeAmount', () => {
  it('detects an overdrawn balance', () => {
    expect(isNegativeAmount('-0.01')).toBe(true);
    expect(isNegativeAmount('0.00')).toBe(false);
    expect(isNegativeAmount('12.00')).toBe(false);
    expect(isNegativeAmount(null)).toBe(false);
  });
});

describe('entryTypeSign', () => {
  it('treats a credit as cash in and a debit as cash out', () => {
    expect(entryTypeSign('CREDIT')).toBe(1);
    expect(entryTypeSign('DEBIT')).toBe(-1);
  });
});

describe('formatSignedAmount', () => {
  it('applies the direction to a stored amount that is always positive', () => {
    expect(formatSignedAmount('CREDIT', '10000.00')).toBe('+S$10,000.00');
    expect(formatSignedAmount('DEBIT', '1250.50')).toBe('-S$1,250.50');
  });

  it('renders a dash when there is no amount', () => {
    expect(formatSignedAmount('DEBIT', null)).toBe('—');
    expect(formatSignedAmount('CREDIT', '')).toBe('—');
  });
});

describe('normalizeCategory', () => {
  it('trims and collapses whitespace so buckets stay consistent', () => {
    expect(normalizeCategory('  Fuel   costs ')).toBe('Fuel costs');
    expect(normalizeCategory('   ')).toBe('');
  });
});
