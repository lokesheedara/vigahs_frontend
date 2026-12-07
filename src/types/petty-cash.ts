// types/petty-cash.ts

/**
 * Direction of a petty cash movement.
 *
 * CREDIT adds cash to a branch's float (a top-up); DEBIT records a spend
 * against it. The balance endpoint is simply `total_credit - total_debit`.
 */
export type PettyCashEntryType = 'CREDIT' | 'DEBIT';

/** Human-readable labels for the two directions. */
export const PETTY_CASH_ENTRY_TYPE_LABELS: Record<PettyCashEntryType, string> = {
  CREDIT: 'Credit',
  DEBIT: 'Debit',
};

/**
 * A single petty cash entry (PettyCashEntryOut).
 *
 * NOTE: `amount` is a server-side Decimal and therefore serialized as a JSON
 * *string* (`"1250.00"`), not a number. Keep it a string end-to-end — format it
 * for display (see `formatMoney`) and send it back verbatim, so the exact value
 * round-trips without float drift.
 */
export interface PettyCashEntry {
  id: string;
  branch_id: string;
  entry_type: PettyCashEntryType;
  /** Decimal-as-string, always > 0. The direction lives in `entry_type`. */
  amount: string;
  /** Free-text bucket, e.g. "fuel", "stationery". */
  category: string | null;
  description: string | null;
  /** External document/voucher number. */
  reference_no: string | null;
  /** YYYY-MM-DD — the date the cash actually moved. */
  entry_date: string;
  /**
   * The attached receipt (PDF or image), or all three `null` when there is
   * none. The file itself is fetched from GET /petty-cash/{id}/receipt.
   */
  receipt_filename: string | null;
  receipt_content_type: string | null;
  /** Bytes. */
  receipt_size: number | null;
  created_by_user_id: string;
  /** ISO 8601 timestamp */
  created_at: string;
  /** ISO 8601 timestamp */
  updated_at: string;
}

/** Payload for POST /petty-cash. Optional fields are omitted when blank. */
export interface PettyCashEntryCreate {
  entry_type: PettyCashEntryType;
  /**
   * Decimal-as-string, strictly > 0. The API also accepts a number, but we
   * always send the string the user typed so the stored value matches it.
   */
  amount: string;
  /** REQUIRED for ROOT_ADMIN, must be omitted for a branch ADMIN. */
  branch_id?: string;
  /** max 60 chars */
  category?: string;
  /** max 500 chars */
  description?: string;
  /** max 64 chars */
  reference_no?: string;
  /** YYYY-MM-DD; the server defaults it to today when omitted. */
  entry_date?: string;
}

/**
 * Payload for PATCH /petty-cash/{id}.
 *
 * The server distinguishes **omitted** from **explicit null**: a key that is
 * absent keeps its stored value, while `null` *clears* the stored value. So only
 * ever send keys that actually changed — build the body with
 * `buildPettyCashEntryPatch` rather than serializing a whole form.
 *
 * `branch_id` is deliberately absent from the API: moving an entry between
 * branches would silently rewrite two balances, so it is not editable.
 * `entry_type`, `amount` and `entry_date` must never be sent as null.
 */
export interface PettyCashEntryUpdate {
  entry_type?: PettyCashEntryType;
  amount?: string;
  category?: string | null;
  description?: string | null;
  reference_no?: string | null;
  entry_date?: string;
}

/** Query params accepted by GET /petty-cash. */
export interface PettyCashEntryListParams {
  entry_type?: PettyCashEntryType;
  /** Exact category match, as stored by the server. */
  category?: string;
  /** root-only branch filter; ignored for branch admins. */
  branch_id?: string;
  /** YYYY-MM-DD, inclusive */
  date_from?: string;
  /** YYYY-MM-DD, inclusive */
  date_to?: string;
  /** >= 1 */
  page?: number;
  /** 1–100, default 20 */
  page_size?: number;
}

/** Paginated list envelope returned by GET /petty-cash (newest first). */
export interface PettyCashEntryListResponse {
  items: PettyCashEntry[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

/**
 * Petty cash totals for one branch (PettyCashBalanceOut).
 *
 * All three money fields are Decimal-as-string. Without a date window these are
 * the branch's current float; with one they are the net movement over that
 * window — the caller knows which, so the copy is decided at the call site.
 */
export interface PettyCashBalance {
  branch_id: string;
  total_credit: string;
  total_debit: string;
  /** `total_credit - total_debit`, so it can legitimately be negative. */
  balance: string;
  entry_count: number;
}

/** Query params accepted by GET /petty-cash/balance. */
export interface PettyCashBalanceParams {
  /** root-only; a branch ADMIN always gets their own branch. */
  branch_id?: string;
  /** YYYY-MM-DD, inclusive */
  date_from?: string;
  /** YYYY-MM-DD, inclusive */
  date_to?: string;
}

/** A fetched receipt file, ready to preview or save. */
export interface PettyCashReceiptFile {
  blob: Blob;
  filename: string;
}
