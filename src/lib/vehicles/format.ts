// lib/vehicles/format.ts
//
// Vehicle-specific lengths and server-normalization mirrors. The generic display
// helpers (`formatEmiAmount`, `formatMakeModel`, `typeNameLookup`) live in
// `src/lib/format.ts` because inventory items share them.

/** Max length the API accepts for a registration number. */
export const MAX_REGISTRATION_LENGTH = 32;

/** Max length the API accepts for a vehicle's notes. */
export const MAX_NOTES_LENGTH = 500;

/** Max length the API accepts for a vehicle type name / description. */
export const MAX_TYPE_NAME_LENGTH = 60;
export const MAX_TYPE_DESCRIPTION_LENGTH = 255;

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
