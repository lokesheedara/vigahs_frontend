// lib/invoice-register/csv.ts
//
// CSV export of one year of the invoice register, totals row last — the same
// shape as the on-screen table. Money is written as the exact decimal strings
// the API sent (no currency symbol), so a spreadsheet can sum it.

import type { InvoiceEntry, InvoiceRegisterTotals } from '@/src/types/invoice-entry';

export interface RegisterCsvOptions {
  year: number;
  /** When set, a Branch column is added (root admin's company-wide view). */
  branchName?: (branchId: string) => string | undefined;
}

const BASE_HEADERS = [
  'Date',
  'Inv no',
  'Vessel name',
  'Inv amount',
  'Credit note',
  'After settlement amount',
];
const NEEDS_QUOTING = /[",\r\n]/;
// Cells starting with these are run as formulas by spreadsheet apps.
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/** Quote a cell when needed and neutralise spreadsheet formula injection. */
export function escapeCsvCell(value: string): string {
  const safe = FORMULA_PREFIX.test(value) ? `'${value}` : value;
  return NEEDS_QUOTING.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function toLine(cells: readonly string[]): string {
  return cells.map(escapeCsvCell).join(',');
}

function entryCells(entry: InvoiceEntry, options: RegisterCsvOptions): string[] {
  const cells = [
    entry.invoice_date,
    entry.invoice_no,
    entry.vessel_name,
    entry.amount,
    entry.credit_note,
    entry.settlement_amount,
  ];
  if (options.branchName) cells.push(options.branchName(entry.branch_id) ?? '');
  return cells;
}

function totalsCells(totals: InvoiceRegisterTotals, options: RegisterCsvOptions): string[] {
  const cells = [
    `Total ${options.year}`,
    `${totals.count} invoices`,
    '',
    totals.amount,
    totals.credit_note,
    totals.settlement,
  ];
  if (options.branchName) cells.push('');
  return cells;
}

/** The register as CSV text (CRLF line endings, as spreadsheet apps expect). */
export function buildRegisterCsv(
  entries: readonly InvoiceEntry[],
  totals: InvoiceRegisterTotals,
  options: RegisterCsvOptions
): string {
  const headers = options.branchName ? [...BASE_HEADERS, 'Branch'] : BASE_HEADERS;
  const lines = [
    toLine(headers),
    ...entries.map((entry) => toLine(entryCells(entry, options))),
    toLine(totalsCells(totals, options)),
  ];
  return lines.join('\r\n');
}

/** `invoice-register-2026.csv` */
export function registerCsvFilename(year: number): string {
  return `invoice-register-${year}.csv`;
}
