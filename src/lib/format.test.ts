// format.test.ts — shared display helpers used by vehicles and inventory.
import { describe, expect, it } from 'vitest';

import { formatEmiAmount, formatMakeModel, formatMoney, typeNameLookup } from './format';

describe('formatEmiAmount', () => {
  it('formats the decimal string the API sends, exactly', () => {
    expect(formatEmiAmount('4500.50')).toBe('S$4,500.50');
    expect(formatEmiAmount('0')).toBe('S$0.00');
    // Thousands grouping, and no float rounding on a value a double can't hold.
    expect(formatEmiAmount('12345678.99')).toBe('S$12,345,678.99');
  });

  it('renders a dash when there is no EMI', () => {
    expect(formatEmiAmount(null)).toBe('—');
    expect(formatEmiAmount(undefined)).toBe('—');
    expect(formatEmiAmount('')).toBe('—');
  });
});

describe('typeNameLookup', () => {
  it('resolves an id to a name and falls back to a dash', () => {
    const lookup = typeNameLookup([{ id: 'type-bike', name: 'bike' }]);
    expect(lookup('type-bike')).toBe('bike');
    expect(lookup('type-unknown')).toBe('—');
    expect(typeNameLookup(undefined)('type-bike')).toBe('—');
  });
});

describe('formatMakeModel', () => {
  it('joins what is present', () => {
    expect(formatMakeModel('Honda', 'Activa')).toBe('Honda Activa');
    expect(formatMakeModel('Honda', null)).toBe('Honda');
    expect(formatMakeModel(null, 'Activa')).toBe('Activa');
    expect(formatMakeModel(null, null)).toBe('—');
  });
});

describe('formatMoney currencies', () => {
  it('shows each branch currency with its own symbol', () => {
    expect(formatMoney('1250.5', 'SGD')).toBe('S$1,250.50');
    expect(formatMoney('1250.5', 'MYR')).toBe('RM1,250.50');
    expect(formatMoney('1250.5', 'USD')).toBe('US$1,250.50');
    expect(formatMoney('-20', 'INR')).toBe('-₹20.00');
  });

  it('defaults to SGD and drops the symbol for a mixed-currency sum', () => {
    expect(formatMoney('99')).toBe('S$99.00');
    expect(formatMoney('1234.5', null)).toBe('1,234.50');
  });
});
