// lib/inventories/patch.ts
//
// PATCH /inventories/{id} treats an **omitted** field and an explicit **null**
// differently: omitted keeps the stored value, `null` clears it. So an edit form
// must send a diff against the item it loaded — serializing the whole form every
// time would blank out every stored field the user never touched.
//
// These helpers are the single place that translates between an InventoryItem
// and the form's all-strings representation, and back into a minimal patch body.

import type {
  InventoryItem,
  InventoryItemCreate,
  InventoryItemUpdate,
} from '@/src/types/inventory';

/**
 * The edit/register form's values. Every nullable API field is a string here
 * (empty string = "not set") because that is what an `<input>` produces;
 * `buildInventoryItemPatch` maps an emptied input back to an explicit `null`.
 */
export interface InventoryItemFormValues {
  inventory_type_id: string;
  item_code: string;
  name: string;
  /** ROOT_ADMIN only — collected on register, never sent on update. */
  branch_id?: string;
  make: string;
  model: string;
  /** Integer-as-string; never nullable on the API, so "" means "leave as is". */
  quantity: string;
  unit: string;
  purchase_date: string;
  /** Decimal-as-string, kept verbatim so the exact value round-trips. */
  emi_per_month: string;
  emis_remaining: string;
  last_inspection_date: string;
  notes: string;
  is_active: boolean;
}

/** Blank form values for the register form. */
export function emptyInventoryItemFormValues(): InventoryItemFormValues {
  return {
    inventory_type_id: '',
    item_code: '',
    name: '',
    branch_id: '',
    make: '',
    model: '',
    // Matches the server's default for a new item.
    quantity: '1',
    unit: '',
    purchase_date: '',
    emi_per_month: '',
    emis_remaining: '',
    last_inspection_date: '',
    notes: '',
    is_active: true,
  };
}

/** `null` -> `""`, everything else stringified, for use as a form value. */
function toFormValue(value: string | number | null): string {
  return value === null ? '' : String(value);
}

/**
 * Seed form values from a loaded item. Values are copied verbatim (including
 * `emi_per_month`'s decimal string) so an untouched field compares equal to the
 * stored one and stays out of the patch body.
 */
export function inventoryItemToFormValues(
  item: InventoryItem
): InventoryItemFormValues {
  return {
    inventory_type_id: item.inventory_type_id,
    item_code: item.item_code,
    name: item.name,
    make: toFormValue(item.make),
    model: toFormValue(item.model),
    quantity: String(item.quantity),
    unit: toFormValue(item.unit),
    purchase_date: toFormValue(item.purchase_date),
    emi_per_month: toFormValue(item.emi_per_month),
    emis_remaining: toFormValue(item.emis_remaining),
    last_inspection_date: toFormValue(item.last_inspection_date),
    notes: toFormValue(item.notes),
    is_active: item.is_active,
  };
}

/**
 * Build the POST /inventories body. Blank optional fields are omitted entirely
 * (rather than sent as `null`), and `branch_id` is included only when the caller
 * is a ROOT_ADMIN — a branch ADMIN must not send it at all.
 *
 * A blank `quantity` is left out so the server applies its own default of 1.
 */
export function buildInventoryItemCreate(
  values: InventoryItemFormValues,
  options: { includeBranchId: boolean }
): InventoryItemCreate {
  const body: InventoryItemCreate = {
    inventory_type_id: values.inventory_type_id,
    item_code: values.item_code.trim(),
    name: values.name.trim(),
  };

  if (options.includeBranchId && values.branch_id) {
    body.branch_id = values.branch_id;
  }

  const make = values.make.trim();
  if (make) body.make = make;

  const model = values.model.trim();
  if (model) body.model = model;

  const quantity = values.quantity.trim();
  if (quantity) body.quantity = Number(quantity);

  const unit = values.unit.trim();
  if (unit) body.unit = unit;

  if (values.purchase_date) body.purchase_date = values.purchase_date;

  const emi = values.emi_per_month.trim();
  if (emi) body.emi_per_month = emi;

  const emisRemaining = values.emis_remaining.trim();
  if (emisRemaining) body.emis_remaining = Number(emisRemaining);

  if (values.last_inspection_date) body.last_inspection_date = values.last_inspection_date;

  const notes = values.notes.trim();
  if (notes) body.notes = notes;

  return body;
}

/**
 * Diff `values` against the item they were loaded from and return only what
 * changed:
 *
 * - unchanged field -> key omitted, so the server keeps the stored value;
 * - cleared optional field -> key sent as `null`, so the server clears it;
 * - `inventory_type_id` / `item_code` / `name` / `quantity` -> sent only when
 *   non-blank and actually different (never `null`, which the API rejects with
 *   422);
 * - `is_active` -> sent only when toggled (never `null`).
 *
 * An empty result means there is nothing to save.
 */
export function buildInventoryItemPatch(
  item: InventoryItem,
  values: InventoryItemFormValues
): InventoryItemUpdate {
  const patch: InventoryItemUpdate = {};

  // --- Required fields: change-only, never null. ---
  if (values.inventory_type_id && values.inventory_type_id !== item.inventory_type_id) {
    patch.inventory_type_id = values.inventory_type_id;
  }

  const itemCode = values.item_code.trim();
  if (itemCode && itemCode !== item.item_code) {
    patch.item_code = itemCode;
  }

  const name = values.name.trim();
  if (name && name !== item.name) {
    patch.name = name;
  }

  const quantity = values.quantity.trim();
  if (quantity && Number(quantity) !== item.quantity) {
    patch.quantity = Number(quantity);
  }

  // --- Nullable text fields: "" means "clear it". ---
  const nullableText = [
    ['make', values.make.trim(), item.make],
    ['model', values.model.trim(), item.model],
    ['unit', values.unit.trim(), item.unit],
    ['purchase_date', values.purchase_date.trim(), item.purchase_date],
    ['emi_per_month', values.emi_per_month.trim(), item.emi_per_month],
    ['last_inspection_date', values.last_inspection_date.trim(), item.last_inspection_date],
    ['notes', values.notes.trim(), item.notes],
  ] as const;

  for (const [field, next, current] of nullableText) {
    if (next !== (current ?? '')) {
      patch[field] = next === '' ? null : next;
    }
  }

  // --- Nullable integer field. ---
  const emisRemaining = values.emis_remaining.trim();
  if (emisRemaining !== toFormValue(item.emis_remaining)) {
    patch.emis_remaining = emisRemaining === '' ? null : Number(emisRemaining);
  }

  // --- Status: change-only, never null. ---
  if (values.is_active !== item.is_active) {
    patch.is_active = values.is_active;
  }

  return patch;
}

/** Whether a patch body would actually change anything. */
export function isEmptyPatch(patch: InventoryItemUpdate): boolean {
  return Object.keys(patch).length === 0;
}
