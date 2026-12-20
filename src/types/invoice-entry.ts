// types/invoice-entry.ts
//
// The invoice register: one line per invoice raised (date, number, vessel,
// amount, credit note). It is linked to an uploaded document only through
// `document_id`, so either side can exist without the other.
//
// Every money field is a server-side Decimal and arrives as a *string*
// (`"1250.00"`). Keep it a string end to end — see `src/lib/decimal.ts`.

/** The upload backing a register line, enough to show and download it. */
export interface LinkedDocument {
  id: string;
  filename: string;
  file_type: 'PDF' | 'EXCEL';
}

/**
 * Invoice factoring through Validus. All optional; money fields are
 * decimal strings.
 */
export interface ValidusFields {
  /** The 1st payment Validus makes once the invoice is factored. */
  validus_first_payment: string | null;
  /** YYYY-MM-DD the 1st payment was made. */
  validus_payment_date: string | null;
  validus_disbursal_fee: string | null;
  /** What was paid back to Validus. */
  validus_repaid_amount: string | null;
  final_amount_received: string | null;
}

/** A single register line (InvoiceEntryOut). */
export interface InvoiceEntry extends ValidusFields {
  id: string;
  branch_id: string;
  /** YYYY-MM-DD */
  invoice_date: string;
  invoice_no: string;
  vessel_name: string;
  /** Decimal-as-string, > 0. */
  amount: string;
  /** Decimal-as-string, 0 <= credit_note <= amount. */
  credit_note: string;
  /** Derived server-side: amount - credit_note. */
  settlement_amount: string;
  remarks: string | null;
  document_id: string | null;
  document: LinkedDocument | null;
  created_by_user_id: string;
  /** ISO 8601 timestamp */
  created_at: string;
  /** ISO 8601 timestamp */
  updated_at: string;
}

/** Sums over a set of register lines. Money fields are decimal strings. */
export interface InvoiceRegisterTotals {
  count: number;
  amount: string;
  credit_note: string;
  settlement: string;
}

/** GET /invoice-entries — one year of the register, oldest first. */
export interface InvoiceRegister {
  year: number;
  items: InvoiceEntry[];
  /** Totals of exactly the rows in `items` (search included). */
  totals: InvoiceRegisterTotals;
  /** Years with entries in scope, plus the current year — ascending. */
  years: number[];
}

/** GET /invoice-entries/monthly — one row per month, January first. */
export interface InvoiceMonthTotals extends InvoiceRegisterTotals {
  /** 1-12 */
  month: number;
}

/** Query params for GET /invoice-entries. */
export interface InvoiceRegisterParams {
  year: number;
  /** Root only; forced server-side for a branch ADMIN. */
  branch_id?: string;
  /** Matches invoice number or vessel name. */
  search?: string;
}

/** Query params for GET /invoice-entries/monthly. */
export type InvoiceMonthlyParams = Omit<InvoiceRegisterParams, 'search'>;

/** POST /invoice-entries body. Optional fields are omitted when blank. */
export interface InvoiceEntryCreate extends Partial<ValidusFields> {
  invoice_no: string;
  vessel_name: string;
  amount: string;
  credit_note?: string;
  /** YYYY-MM-DD; the server defaults to today when omitted. */
  invoice_date?: string;
  remarks?: string;
  /** REQUIRED for ROOT_ADMIN, must be omitted for a branch ADMIN. */
  branch_id?: string;
}

/**
 * PATCH /invoice-entries/{id} body — only the fields that changed. An omitted
 * key keeps its value; `remarks: null` clears it. The branch is not editable.
 */
export interface InvoiceEntryUpdate extends Partial<ValidusFields> {
  invoice_no?: string;
  vessel_name?: string;
  amount?: string;
  credit_note?: string;
  invoice_date?: string;
  remarks?: string | null;
}
