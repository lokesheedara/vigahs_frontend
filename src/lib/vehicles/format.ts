// lib/vehicles/format.ts

/** Max length the API accepts for a registration number. */
export const MAX_REGISTRATION_LENGTH = 32;

/** Max length the API accepts for a vehicle's notes. */
export const MAX_NOTES_LENGTH = 500;

/** Max length the API accepts for a vehicle type name / description. */
export const MAX_TYPE_NAME_LENGTH = 60;
export const MAX_TYPE_DESCRIPTION_LENGTH = 255;

const emiFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format an EMI amount for display, e.g. "4500.50" -> "₹4,500.50".
 *
 * `emi_per_month` arrives as a decimal *string* (a server-side Decimal), so it
 * is handed to `Intl.NumberFormat` as-is: the formatter accepts decimal strings
 * and formats them exactly, with no float rounding in between. Never parse the
 * value into state that is later sent back to the API.
 */
export function formatEmiAmount(value: string | null | undefined): string {
  if (value === null || value === undefined || value.trim() === '') return '—';
  try {
    return emiFormatter.format(value as unknown as number);
  } catch {
    // Anything the formatter rejects is shown verbatim rather than swallowed.
    return value;
  }
}

/**
 * Mirror of the server's registration-number normalization: spaces and hyphens
 * stripped, upper-cased (`"ka-01 ab 1234"` -> `"KA01AB1234"`).
 *
 * Used to compare a typed value against the stored one so an edit that only
 * differs in casing or spacing isn't sent as a change. The server still
 * normalizes authoritatively and its response is what gets rendered.
 */
export function normalizeRegistrationNumber(value: string): string {
  return value.replace(/[\s-]/g, '').toUpperCase();
}

/**
 * Mirror of the server's vehicle-type name normalization: lower-cased with
 * whitespace collapsed (`" BiKe "` -> `"bike"`). Only used to warn about a
 * duplicate before submitting; the server has the final say.
 */
export function normalizeVehicleTypeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Build a `vehicle_type_id` -> name lookup. The vehicle list only carries the
 * id, so the types list is what resolves it for display.
 */
export function vehicleTypeNameLookup(
  types: { id: string; name: string }[] | undefined
): (id: string) => string {
  const byId = new Map((types ?? []).map((type) => [type.id, type.name]));
  return (id: string) => byId.get(id) ?? '—';
}

/** "Honda Activa", or a single value, or "—" when both are missing. */
export function formatMakeModel(
  make: string | null | undefined,
  model: string | null | undefined
): string {
  const parts = [make, model].filter((part): part is string => Boolean(part && part.trim()));
  return parts.length > 0 ? parts.join(' ') : '—';
}
