// format.test.ts
import { describe, expect, it } from 'vitest';

import { normalizeRegistrationNumber, normalizeVehicleTypeName } from './format';

describe('normalizeRegistrationNumber', () => {
  it('mirrors the server: spaces and hyphens stripped, upper-cased', () => {
    expect(normalizeRegistrationNumber('ka-01 ab 1234')).toBe('KA01AB1234');
    expect(normalizeRegistrationNumber('KA01AB1234')).toBe('KA01AB1234');
  });
});

describe('normalizeVehicleTypeName', () => {
  it('mirrors the server: lower-cased with whitespace collapsed', () => {
    expect(normalizeVehicleTypeName(' BiKe ')).toBe('bike');
    expect(normalizeVehicleTypeName('Delivery   Van')).toBe('delivery van');
  });
});
