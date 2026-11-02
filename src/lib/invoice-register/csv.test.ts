import { describe, expect, it } from 'vitest';

import {
  buildRegisterCsv,
  escapeCsvCell,
  registerCsvFilename,
} from '@/src/lib/invoice-register/csv';
import { LINKED_ENTRY, UNLINKED_ENTRY, registerFor } from '@/src/test/fixtures/invoice-entries';

describe('register CSV export', () => {
  const register = registerFor(2026, [LINKED_ENTRY, UNLINKED_ENTRY]);

  it('writes the table columns, one row per invoice and the totals row last', () => {
    const lines = buildRegisterCsv(register.items, register.totals, { year: 2026 }).split('\r\n');
    expect(lines[0]).toBe(
      'Date,Inv no,Vessel name,Inv amount,Credit note,After settlement amount',
    );
    expect(lines[1]).toBe('2026-03-04,VT-2026-001,MV Ocean Pride,12500.50,500.25,12000.25');
    expect(lines[3]).toBe('Total 2026,2 invoices,,20500.50,500.25,20000.25');
    expect(lines).toHaveLength(4);
  });

  it('adds a Branch column for the company-wide view', () => {
    const csv = buildRegisterCsv(register.items, register.totals, {
      year: 2026,
      branchName: (id) => (id === 'branch-1' ? 'Tuas Yard' : undefined),
    });
    const lines = csv.split('\r\n');
    expect(lines[0].endsWith(',Branch')).toBe(true);
    expect(lines[1].endsWith(',Tuas Yard')).toBe(true);
    expect(lines[2].endsWith(',')).toBe(true);
  });

  it('quotes awkward cells and defuses spreadsheet formulas', () => {
    expect(escapeCsvCell('MV "Sea", Star')).toBe('"MV ""Sea"", Star"');
    expect(escapeCsvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(escapeCsvCell('plain')).toBe('plain');
  });

  it('names the file after the year', () => {
    expect(registerCsvFilename(2025)).toBe('invoice-register-2025.csv');
  });
});
