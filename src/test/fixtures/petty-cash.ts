// test/fixtures/petty-cash.ts
import type { PettyCashBalance, PettyCashEntry } from '@/src/types/petty-cash';

/**
 * A fully populated DEBIT. Every nullable field carries a value so a patch test
 * can prove that untouched fields are left out of the body instead of being
 * nulled — `amount` is a decimal *string*, exactly as the API sends it.
 */
export const DEBIT_ENTRY: PettyCashEntry = {
  id: 'entry-1',
  branch_id: 'branch-1',
  entry_type: 'DEBIT',
  amount: '1250.50',
  category: 'fuel',
  description: 'Diesel for the pickup',
  reference_no: 'VCH-1042',
  entry_date: '2026-08-04',
  receipt_filename: null,
  receipt_content_type: null,
  receipt_size: null,
  created_by_user_id: 'user-admin',
  created_at: '2026-08-04T22:01:10.367997+05:30',
  updated_at: '2026-08-04T22:01:10.367997+05:30',
};

/** A CREDIT with every optional field left unset, in a different branch. */
export const CREDIT_ENTRY: PettyCashEntry = {
  id: 'entry-2',
  branch_id: 'branch-2',
  entry_type: 'CREDIT',
  amount: '10000.00',
  category: null,
  description: null,
  reference_no: null,
  entry_date: '2026-08-01',
  receipt_filename: null,
  receipt_content_type: null,
  receipt_size: null,
  created_by_user_id: 'user-root',
  created_at: '2026-08-01T09:15:00+05:30',
  updated_at: '2026-08-01T09:15:00+05:30',
};

/** Per-branch totals matching the two entries above. */
export const BALANCES: PettyCashBalance[] = [
  {
    branch_id: 'branch-1',
    total_credit: '5000.00',
    total_debit: '1250.50',
    balance: '3749.50',
    entry_count: 2,
  },
  {
    branch_id: 'branch-2',
    total_credit: '10000.00',
    total_debit: '0.00',
    balance: '10000.00',
    entry_count: 1,
  },
];
