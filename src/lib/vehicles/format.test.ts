// format.test.ts
import { describe, expect, it } from 'vitest';

import {
  formatEmiAmount,
  formatMakeModel,
  normalizeRegistrationNumber,
  normalizeVehicleTypeName,
  vehicleTypeNameLookup,
} from './format';

describe('formatEmiAmount', () => {
  it('formats the decimal string the API sends, exactly', () => {
    expect(formatEmiAmount('4500.50')).toBe('₹4,500.50');
    expect(formatEmiAmount('0')).toBe('₹0.00');
    // Indian grouping, and no float rounding on a value a double can't hold.
    expect(formatEmiAmount('12345678.99')).toBe('₹1,23,45,678.99');
  });

  it('renders a dash when the vehicle has no EMI', () => {
    expect(formatEmiAmount(null)).toBe('—');
    expect(formatEmiAmount(undefined)).toBe('—');
    expect(formatEmiAmount('')).toBe('—');
  });
});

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

describe('vehicleTypeNameLookup', () => {
  it('resolves an id to a name and falls back to a dash', () => {
    const lookup = vehicleTypeNameLookup([{ id: 'type-bike', name: 'bike' }]);
    expect(lookup('type-bike')).toBe('bike');
    expect(lookup('type-unknown')).toBe('—');
    expect(vehicleTypeNameLookup(undefined)('type-bike')).toBe('—');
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
