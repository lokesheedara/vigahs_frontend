// test/fixtures/invoice-entries.ts
import type {
  InvoiceEntry,
  InvoiceMonthTotals,
  InvoiceRegister,
} from '@/src/types/invoice-entry';

const TIMESTAMP = '2026-03-04T10:00:00+08:00';

/** Branch 1, with a credit note and a linked PDF. */
export const LINKED_ENTRY: InvoiceEntry = {
  id: 'inv-entry-1',
  branch_id: 'branch-1',
  invoice_date: '2026-03-04',
  invoice_no: 'VT-2026-001',
  vessel_name: 'MV Ocean Pride',
  amount: '12500.50',
  credit_note: '500.25',
  settlement_amount: '12000.25',
  remarks: 'Hull blasting',
  document_id: 'doc-1',
  document: { id: 'doc-1', filename: 'vt-2026-001.pdf', file_type: 'PDF' },
  validus_first_payment: null,
  validus_payment_date: null,
  validus_disbursal_fee: null,
  validus_repaid_amount: null,
  final_amount_received: null,
  created_by_user_id: 'user-admin',
  created_at: TIMESTAMP,
  updated_at: TIMESTAMP,
};

/** Branch 2, no credit note, no document. */
export const UNLINKED_ENTRY: InvoiceEntry = {
  id: 'inv-entry-2',
  branch_id: 'branch-2',
  invoice_date: '2026-07-19',
  invoice_no: 'VT-2026-002',
  vessel_name: 'MT Straits Star',
  amount: '8000.00',
  credit_note: '0.00',
  settlement_amount: '8000.00',
  remarks: null,
  document_id: null,
  document: null,
  validus_first_payment: null,
  validus_payment_date: null,
  validus_disbursal_fee: null,
  validus_repaid_amount: null,
  final_amount_received: null,
  created_by_user_id: 'user-root',
  created_at: TIMESTAMP,
  updated_at: TIMESTAMP,
};

/** The register for a year, built around the two fixtures above. */
export function registerFor(year: number, items: InvoiceEntry[]): InvoiceRegister {
  const totals =
    items.length === 0
      ? { count: 0, amount: '0.00', credit_note: '0.00', settlement: '0.00' }
      : { count: 2, amount: '20500.50', credit_note: '500.25', settlement: '20000.25' };
  return { year, items, totals, years: [2025, 2026] };
}

/** Monthly totals with March and July populated. */
export const MONTHLY_TOTALS: InvoiceMonthTotals[] = Array.from({ length: 12 }, (_, index) => {
  const month = index + 1;
  if (month === 3) {
    return { month, count: 1, amount: '12500.50', credit_note: '500.25', settlement: '12000.25' };
  }
  if (month === 7) {
    return { month, count: 1, amount: '8000.00', credit_note: '0.00', settlement: '8000.00' };
  }
  return { month, count: 0, amount: '0.00', credit_note: '0.00', settlement: '0.00' };
});
