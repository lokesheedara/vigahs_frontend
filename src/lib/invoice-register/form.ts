// lib/invoice-register/form.ts
//
// Form values, validation and request bodies for the invoice register. The
// same rules back the entry dialog and the upload dialog's "add to invoice
// register" section, and they mirror the API: invoice no 1–64 chars, vessel
// 1–120, amount > 0 and credit note ≥ 0 with ≤ 2 dp, credit note ≤ amount.

import { compareDecimals, decimalsEqual, isMoneyInput, subtractDecimals } from '@/src/lib/decimal';
import type {
  InvoiceEntry,
  InvoiceEntryCreate,
  InvoiceEntryUpdate,
} from '@/src/types/invoice-entry';
import type { UploadRegisterFields } from '@/src/types/invoice';

export const MAX_INVOICE_NO_LENGTH = 64;
export const MAX_VESSEL_NAME_LENGTH = 120;
export const MAX_REMARKS_LENGTH = 500;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONEY_FORMAT_MESSAGE = 'Enter an amount with up to 2 decimal places';

/** The four register fields shared by the entry and upload forms. */
export interface RegisterFieldValues {
  invoice_no: string;
  vessel_name: string;
  amount: string;
  credit_note: string;
}

/** Validus factoring money fields, all optional. */
export const VALIDUS_MONEY_FIELDS = [
  'validus_first_payment',
  'validus_disbursal_fee',
  'validus_repaid_amount',
  'final_amount_received',
] as const;

export type ValidusMoneyField = (typeof VALIDUS_MONEY_FIELDS)[number];

/** Validus factoring inputs; blank means not factored (yet). */
export type ValidusFormValues = Record<ValidusMoneyField | 'validus_payment_date', string>;

/** The full create/edit form. Everything is a string, as inputs produce. */
export interface InvoiceEntryFormValues extends RegisterFieldValues, ValidusFormValues {
  /** YYYY-MM-DD */
  invoice_date: string;
  remarks: string;
  /** Root admin in company view only. */
  branch_id: string;
}

function emptyValidus(): ValidusFormValues {
  return {
    validus_first_payment: '',
    validus_payment_date: '',
    validus_disbursal_fee: '',
    validus_repaid_amount: '',
    final_amount_received: '',
  };
}

export type FormErrors<T> = Partial<Record<keyof T, string>>;

export function emptyRegisterFields(): RegisterFieldValues {
  return { invoice_no: '', vessel_name: '', amount: '', credit_note: '' };
}

export function emptyInvoiceEntryFormValues(invoiceDate: string): InvoiceEntryFormValues {
  return {
    ...emptyRegisterFields(),
    ...emptyValidus(),
    invoice_date: invoiceDate,
    remarks: '',
    branch_id: '',
  };
}

/** Seed the edit form verbatim so untouched fields diff as unchanged. */
export function invoiceEntryToFormValues(entry: InvoiceEntry): InvoiceEntryFormValues {
  return {
    invoice_no: entry.invoice_no,
    vessel_name: entry.vessel_name,
    amount: entry.amount,
    credit_note: entry.credit_note,
    invoice_date: entry.invoice_date,
    remarks: entry.remarks ?? '',
    branch_id: entry.branch_id,
    validus_first_payment: entry.validus_first_payment ?? '',
    validus_payment_date: entry.validus_payment_date ?? '',
    validus_disbursal_fee: entry.validus_disbursal_fee ?? '',
    validus_repaid_amount: entry.validus_repaid_amount ?? '',
    final_amount_received: entry.final_amount_received ?? '',
  };
}

function requiredText(value: string, label: string, max: number): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required`;
  if (trimmed.length > max) return `Use at most ${max} characters`;
  return undefined;
}

function amountError(value: string): string | undefined {
  if (!value.trim()) return 'Invoice amount is required';
  if (!isMoneyInput(value)) return MONEY_FORMAT_MESSAGE;
  if (compareDecimals(value, '0') !== 1) return 'Invoice amount must be more than zero';
  return undefined;
}

function creditNoteError(credit: string, amount: string): string | undefined {
  if (!credit.trim()) return undefined;
  if (!isMoneyInput(credit)) return MONEY_FORMAT_MESSAGE;
  if (isMoneyInput(amount) && compareDecimals(credit, amount) === 1) {
    return 'Credit note cannot exceed the invoice amount';
  }
  return undefined;
}

function optionalMoneyError(value: string): string | undefined {
  if (!value.trim()) return undefined;
  return isMoneyInput(value) ? undefined : MONEY_FORMAT_MESSAGE;
}

/** Drop the keys whose value is undefined, so `{}` means "valid". */
function compact<T>(errors: FormErrors<T>): FormErrors<T> {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined)
  ) as FormErrors<T>;
}

/** Validate the four shared register fields. `{}` means valid. */
export function validateRegisterFields(values: RegisterFieldValues): FormErrors<RegisterFieldValues> {
  return compact<RegisterFieldValues>({
    invoice_no: requiredText(values.invoice_no, 'Invoice number', MAX_INVOICE_NO_LENGTH),
    vessel_name: requiredText(values.vessel_name, 'Vessel name', MAX_VESSEL_NAME_LENGTH),
    amount: amountError(values.amount),
    credit_note: creditNoteError(values.credit_note, values.amount),
  });
}

/** Validate the full entry form. `requireBranch` for root company view creates. */
export function validateInvoiceEntryForm(
  values: InvoiceEntryFormValues,
  options: { requireBranch: boolean }
): FormErrors<InvoiceEntryFormValues> {
  return compact<InvoiceEntryFormValues>({
    ...validateRegisterFields(values),
    invoice_date: DATE_PATTERN.test(values.invoice_date) ? undefined : 'Invoice date is required',
    remarks:
      values.remarks.trim().length > MAX_REMARKS_LENGTH
        ? `Use at most ${MAX_REMARKS_LENGTH} characters`
        : undefined,
    branch_id: options.requireBranch && !values.branch_id ? 'Select a branch' : undefined,
    ...Object.fromEntries(
      VALIDUS_MONEY_FIELDS.map((field) => [field, optionalMoneyError(values[field])])
    ),
    validus_payment_date:
      values.validus_payment_date && !DATE_PATTERN.test(values.validus_payment_date)
        ? 'Enter a valid date'
        : undefined,
  });
}

export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}

/**
 * Live "after settlement" figure: amount − credit note (blank credit = 0), or
 * `null` while the amount isn't a valid number yet.
 */
export function settlementPreview(amount: string, creditNote: string): string | null {
  if (!isMoneyInput(amount)) return null;
  const credit = creditNote.trim() || '0';
  if (!isMoneyInput(credit)) return null;
  return subtractDecimals(amount.trim(), credit);
}

/** Upload-form register fields as sent with the multipart upload. */
export function buildUploadRegisterFields(values: RegisterFieldValues): UploadRegisterFields {
  const body: UploadRegisterFields = {
    invoice_no: values.invoice_no.trim(),
    vessel_name: values.vessel_name.trim(),
    amount: values.amount.trim(),
  };
  const credit = values.credit_note.trim();
  if (credit) body.credit_note = credit;
  return body;
}

/** POST body; `branchId` only when the caller must name a branch (root). */
export function buildInvoiceEntryCreate(
  values: InvoiceEntryFormValues,
  branchId?: string
): InvoiceEntryCreate {
  const body: InvoiceEntryCreate = {
    ...buildUploadRegisterFields(values),
    invoice_date: values.invoice_date,
  };
  const remarks = values.remarks.trim();
  if (remarks) body.remarks = remarks;
  if (branchId) body.branch_id = branchId;
  for (const field of VALIDUS_MONEY_FIELDS) {
    const value = values[field].trim();
    if (value) body[field] = value;
  }
  if (values.validus_payment_date) body.validus_payment_date = values.validus_payment_date;
  return body;
}

/** Changed required text fields (trimmed, never sent blank). */
function textChanges(entry: InvoiceEntry, values: InvoiceEntryFormValues): InvoiceEntryUpdate {
  const patch: InvoiceEntryUpdate = {};
  const invoiceNo = values.invoice_no.trim();
  if (invoiceNo && invoiceNo !== entry.invoice_no) patch.invoice_no = invoiceNo;
  const vessel = values.vessel_name.trim();
  if (vessel && vessel !== entry.vessel_name) patch.vessel_name = vessel;
  if (values.invoice_date && values.invoice_date !== entry.invoice_date) {
    patch.invoice_date = values.invoice_date;
  }
  return patch;
}

/** Changed money fields, compared numerically (`"12"` equals `"12.00"`). */
function moneyChanges(entry: InvoiceEntry, values: InvoiceEntryFormValues): InvoiceEntryUpdate {
  const patch: InvoiceEntryUpdate = {};
  const amount = values.amount.trim();
  if (amount && !decimalsEqual(amount, entry.amount)) patch.amount = amount;
  const credit = values.credit_note.trim() || '0';
  if (!decimalsEqual(credit, entry.credit_note)) patch.credit_note = credit;
  return patch;
}

/** Changed Validus fields; a cleared one is sent as `null`. */
function validusChanges(entry: InvoiceEntry, values: InvoiceEntryFormValues): InvoiceEntryUpdate {
  const patch: InvoiceEntryUpdate = {};
  for (const field of VALIDUS_MONEY_FIELDS) {
    const value = values[field].trim();
    const stored = entry[field];
    if (!value) {
      if (stored !== null) patch[field] = null;
    } else if (stored === null || !decimalsEqual(value, stored)) {
      patch[field] = value;
    }
  }
  const date = values.validus_payment_date || null;
  if (date !== entry.validus_payment_date) patch.validus_payment_date = date;
  return patch;
}

/** PATCH body: only what changed; an emptied remark is sent as `null`. */
export function buildInvoiceEntryPatch(
  entry: InvoiceEntry,
  values: InvoiceEntryFormValues
): InvoiceEntryUpdate {
  const patch = { ...textChanges(entry, values), ...moneyChanges(entry, values) };
  const remarks = values.remarks.trim();
  if (remarks !== (entry.remarks ?? '')) patch.remarks = remarks || null;
  return { ...patch, ...validusChanges(entry, values) };
}

export function isEmptyPatch(patch: InvoiceEntryUpdate): boolean {
  return Object.keys(patch).length === 0;
}
