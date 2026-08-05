// lib/petty-cash/patch.ts
//
// PATCH /petty-cash/{id} treats an **omitted** field and an explicit **null**
// differently: omitted keeps the stored value, `null` clears it. So an edit form
// must send a diff against the entry it loaded — serializing the whole form every
// time would blank out every stored field the user never touched.
//
// These helpers are the single place that translates between a PettyCashEntry and
// the form's all-strings representation, and back into a minimal patch body.

import { todayISO } from '@/src/lib/format';
import { decimalsEqual, normalizeCategory } from '@/src/lib/petty-cash/format';
import type {
  PettyCashEntry,
  PettyCashEntryCreate,
  PettyCashEntryType,
  PettyCashEntryUpdate,
} from '@/src/types/petty-cash';

/**
 * The record/edit form's values. Every nullable API field is a string here
 * (empty string = "not set") because that is what an `<input>` produces;
 * `buildPettyCashEntryPatch` maps an emptied input back to an explicit `null`.
 */
export interface PettyCashEntryFormValues {
  entry_type: PettyCashEntryType;
  /** Decimal-as-string, kept verbatim so the exact value round-trips. */
  amount: string;
  /** ROOT_ADMIN only — collected when recording, never sent on update. */
  branch_id?: string;
  category: string;
  description: string;
  reference_no: string;
  /** YYYY-MM-DD */
  entry_date: string;
}

/**
 * Blank form values for a new entry.
 *
 * DEBIT is the default because recording a spend is the common case, and the
 * date is pre-filled with today — which is also what the server would default to
 * — so the field shows the value that will actually be stored.
 */
export function emptyPettyCashEntryFormValues(): PettyCashEntryFormValues {
  return {
    entry_type: 'DEBIT',
    amount: '',
    branch_id: '',
    category: '',
    description: '',
    reference_no: '',
    entry_date: todayISO(),
  };
}

/** `null` -> `""`, for use as a form value. */
function toFormValue(value: string | null): string {
  return value === null ? '' : value;
}

/**
 * Seed form values from a loaded entry. Values are copied verbatim (including
 * `amount`'s decimal string) so an untouched field compares equal to the stored
 * one and stays out of the patch body.
 */
export function pettyCashEntryToFormValues(
  entry: PettyCashEntry
): PettyCashEntryFormValues {
  return {
    entry_type: entry.entry_type,
    amount: entry.amount,
    category: toFormValue(entry.category),
    description: toFormValue(entry.description),
    reference_no: toFormValue(entry.reference_no),
    entry_date: entry.entry_date,
  };
}

/**
 * Build the POST /petty-cash body. Blank optional fields are omitted entirely
 * (rather than sent as `null`), and `branch_id` is included only when the caller
 * is a ROOT_ADMIN — a branch ADMIN must not send it at all.
 */
export function buildPettyCashEntryCreate(
  values: PettyCashEntryFormValues,
  options: { includeBranchId: boolean }
): PettyCashEntryCreate {
  const body: PettyCashEntryCreate = {
    entry_type: values.entry_type,
    // Sent as the string the user typed — the API accepts a decimal string and
    // stores it exactly, with no float in the middle.
    amount: values.amount.trim(),
  };

  if (options.includeBranchId && values.branch_id) {
    body.branch_id = values.branch_id;
  }

  const category = normalizeCategory(values.category);
  if (category) body.category = category;

  const description = values.description.trim();
  if (description) body.description = description;

  const referenceNo = values.reference_no.trim();
  if (referenceNo) body.reference_no = referenceNo;

  // Omitting this would let the server default to today, but the form already
  // shows a date, so send exactly what the user sees.
  if (values.entry_date) body.entry_date = values.entry_date;

  return body;
}

/**
 * Diff `values` against the entry they were loaded from and return only what
 * changed:
 *
 * - unchanged field -> key omitted, so the server keeps the stored value;
 * - cleared optional field -> key sent as `null`, so the server clears it;
 * - `entry_type` / `amount` / `entry_date` -> sent only when non-blank and
 *   actually different (never `null`, which would either be rejected or wipe a
 *   required value);
 * - `amount` is compared numerically, so re-saving `"1200"` over a stored
 *   `"1200.00"` is not a change.
 *
 * An empty result means there is nothing to save. `branch_id` is never part of a
 * patch — the API does not allow moving an entry between branches.
 */
export function buildPettyCashEntryPatch(
  entry: PettyCashEntry,
  values: PettyCashEntryFormValues
): PettyCashEntryUpdate {
  const patch: PettyCashEntryUpdate = {};

  // --- Required fields: change-only, never null. ---
  if (values.entry_type !== entry.entry_type) {
    patch.entry_type = values.entry_type;
  }

  const amount = values.amount.trim();
  if (amount && !decimalsEqual(amount, entry.amount)) {
    patch.amount = amount;
  }

  const entryDate = values.entry_date.trim();
  if (entryDate && entryDate !== entry.entry_date) {
    patch.entry_date = entryDate;
  }

  // --- Nullable text fields: "" means "clear it". ---
  const nullableText = [
    ['category', normalizeCategory(values.category), entry.category],
    ['description', values.description.trim(), entry.description],
    ['reference_no', values.reference_no.trim(), entry.reference_no],
  ] as const;

  for (const [field, next, current] of nullableText) {
    if (next !== (current ?? '')) {
      patch[field] = next === '' ? null : next;
    }
  }

  return patch;
}

/** Whether a patch body would actually change anything. */
export function isEmptyPatch(patch: PettyCashEntryUpdate): boolean {
  return Object.keys(patch).length === 0;
}
