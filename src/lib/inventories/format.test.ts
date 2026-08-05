// format.test.ts
import { describe, expect, it } from 'vitest';

import { formatQuantity, normalizeInventoryTypeName } from './format';

describe('normalizeInventoryTypeName', () => {
  it('mirrors the server: lower-cased with whitespace collapsed', () => {
    expect(normalizeInventoryTypeName(' ToOlS ')).toBe('tools');
    expect(normalizeInventoryTypeName('Safety   Gear')).toBe('safety gear');
  });
});

describe('formatQuantity', () => {
  it('appends the unit when the item has one', () => {
    expect(formatQuantity(6, 'pcs')).toBe('6 pcs');
    expect(formatQuantity(1, ' box ')).toBe('1 box');
  });

  it('renders the bare count when there is no unit', () => {
    expect(formatQuantity(6, null)).toBe('6');
    expect(formatQuantity(6, '')).toBe('6');
    expect(formatQuantity(6, '   ')).toBe('6');
  });

  it('renders a zero quantity as 0, not a dash — quantity is never unset', () => {
    expect(formatQuantity(0, 'pcs')).toBe('0 pcs');
    expect(formatQuantity(0, null)).toBe('0');
  });
});
