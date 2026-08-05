// lib/inventories/format.ts
//
// Inventory-specific lengths, the server-normalization mirror for type names,
// and quantity display. The generic display helpers (`formatEmiAmount`,
// `formatMakeModel`, `typeNameLookup`) live in `src/lib/format.ts` because
// vehicles share them.

/** Max length the API accepts for an item code. */
export const MAX_ITEM_CODE_LENGTH = 32;

/** Max length the API accepts for an item name. */
export const MAX_ITEM_NAME_LENGTH = 120;

/** Max length the API accepts for `make` / `model`. */
export const MAX_MAKE_MODEL_LENGTH = 60;

/** Max length the API accepts for a unit of measure. */
export const MAX_UNIT_LENGTH = 20;

/** Max length the API accepts for an item's notes. */
export const MAX_NOTES_LENGTH = 500;

/** Max length the API accepts for an inventory type name / description. */
export const MAX_TYPE_NAME_LENGTH = 60;
export const MAX_TYPE_DESCRIPTION_LENGTH = 255;

/**
 * Mirror of the server's inventory-type name normalization: lower-cased with
 * whitespace collapsed (`" ToOlS "` -> `"tools"`). Only used to warn about a
 * duplicate before submitting; the server has the final say.
 */
export function normalizeInventoryTypeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * "12 pcs", or just "12" when the item carries no unit of measure.
 *
 * `quantity` is never null — the server defaults it to 1 — so a 0 renders as
 * "0" rather than a dash.
 */
export function formatQuantity(
  quantity: number,
  unit: string | null | undefined
): string {
  const trimmedUnit = unit?.trim();
  return trimmedUnit ? `${quantity} ${trimmedUnit}` : String(quantity);
}
