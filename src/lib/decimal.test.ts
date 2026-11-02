import { describe, expect, it } from 'vitest';

import {
  compareDecimals,
  decimalToNumber,
  decimalsEqual,
  fromMinorUnits,
  isMoneyInput,
  subtractDecimals,
  sumDecimals,
  toMinorUnits,
} from '@/src/lib/decimal';

describe('decimal helpers', () => {
  it('round-trips decimal strings through integer cents', () => {
    expect(toMinorUnits('1250.5')).toBe(BigInt(125050));
    expect(toMinorUnits('-0.07')).toBe(BigInt(-7));
    expect(toMinorUnits('abc')).toBeNull();
    expect(toMinorUnits('')).toBeNull();
    expect(fromMinorUnits(BigInt(5))).toBe('0.05');
    expect(fromMinorUnits(BigInt(-125050))).toBe('-1250.50');
  });

  it('sums exactly where floats would drift', () => {
    expect(sumDecimals(['0.10', '0.20'])).toBe('0.30');
    expect(sumDecimals(['12500.50', '8000', 'oops', null])).toBe('20500.50');
    expect(sumDecimals([])).toBe('0.00');
  });

  it('subtracts and compares, or reports an unusable input', () => {
    expect(subtractDecimals('12500.50', '500.25')).toBe('12000.25');
    expect(subtractDecimals('1', 'x')).toBeNull();
    expect(compareDecimals('12', '12.00')).toBe(0);
    expect(compareDecimals('2', '10')).toBe(-1);
    expect(compareDecimals('10.01', '10')).toBe(1);
    expect(compareDecimals('', '1')).toBeNull();
    expect(decimalsEqual('7', '7.00')).toBe(true);
  });

  it('accepts only non-negative amounts with up to 2 decimals as input', () => {
    expect(isMoneyInput('100')).toBe(true);
    expect(isMoneyInput(' 100.5 ')).toBe(true);
    expect(isMoneyInput('100.555')).toBe(false);
    expect(isMoneyInput('-1')).toBe(false);
    expect(isMoneyInput('1e3')).toBe(false);
  });

  it('converts to a number for visual scale only', () => {
    expect(decimalToNumber('12.34')).toBeCloseTo(12.34);
    expect(decimalToNumber(undefined)).toBe(0);
  });
});
