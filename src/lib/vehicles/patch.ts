// lib/vehicles/patch.ts
//
// PATCH /vehicles/{id} treats an **omitted** field and an explicit **null**
// differently: omitted keeps the stored value, `null` clears it. So an edit form
// must send a diff against the vehicle it loaded — serializing the whole form
// every time would blank out every stored field the user never touched.
//
// These helpers are the single place that translates between a Vehicle and the
// form's all-strings representation, and back into a minimal patch body.

import { normalizeRegistrationNumber } from './format';
import type { Vehicle, VehicleCreate, VehicleUpdate } from '@/src/types/vehicle';

/**
 * The edit/register form's values. Every nullable API field is a string here
 * (empty string = "not set") because that is what an `<input>` produces;
 * `buildVehiclePatch` maps an emptied input back to an explicit `null`.
 */
export interface VehicleFormValues {
  /**
   * The vehicle type as typed: an existing type's name, or a new one, which
   * the server adds to the shared list.
   */
  vehicle_type_name: string;
  /** The vehicle number. */
  registration_number: string;
  /** ROOT_ADMIN only — collected on register, never sent on update. */
  branch_id?: string;
  make: string;
  model: string;
  purchase_date: string;
  /** Decimal-as-string, kept verbatim so the exact value round-trips. */
  monthly_installment: string;
  /** Outstanding loan amount, decimal-as-string. */
  loan_remaining: string;
  last_inspection_date: string;
  iu_label_no: string;
  road_tax_expiry: string;
  insurer: string;
  insurance_policy_no: string;
  insurance_expiry: string;
  season_parking: boolean;
  season_parking_location: string;
  season_parking_start: string;
  season_parking_end: string;
  notes: string;
  is_active: boolean;
}

/** Optional text, date and money fields: blank means "not set". */
const OPTIONAL_FIELDS = [
  'make',
  'model',
  'purchase_date',
  'monthly_installment',
  'loan_remaining',
  'last_inspection_date',
  'iu_label_no',
  'road_tax_expiry',
  'insurer',
  'insurance_policy_no',
  'insurance_expiry',
  'notes',
] as const;

/** Only kept while the vehicle has season parking. */
const SEASON_PARKING_FIELDS = [
  'season_parking_location',
  'season_parking_start',
  'season_parking_end',
] as const;

type OptionalField = (typeof OPTIONAL_FIELDS)[number] | (typeof SEASON_PARKING_FIELDS)[number];

/** Blank form values for the register form. */
export function emptyVehicleFormValues(): VehicleFormValues {
  return {
    vehicle_type_name: '',
    registration_number: '',
    branch_id: '',
    make: '',
    model: '',
    purchase_date: '',
    monthly_installment: '',
    loan_remaining: '',
    last_inspection_date: '',
    iu_label_no: '',
    road_tax_expiry: '',
    insurer: '',
    insurance_policy_no: '',
    insurance_expiry: '',
    season_parking: false,
    season_parking_location: '',
    season_parking_start: '',
    season_parking_end: '',
    notes: '',
    is_active: true,
  };
}

/** `null` -> `""`, everything else stringified, for use as a form value. */
function toFormValue(value: string | number | null): string {
  return value === null ? '' : String(value);
}

/** Type names compare the way the server stores them: trimmed, single-spaced, lower-case. */
export function normalizeTypeName(name: string): string {
  return name.split(/\s+/).filter(Boolean).join(' ').toLowerCase();
}

/**
 * Seed form values from a loaded vehicle and its type's name. Values are
 * copied verbatim (including decimal strings) so an untouched field compares
 * equal to the stored one and stays out of the patch body.
 */
export function vehicleToFormValues(vehicle: Vehicle, typeName: string): VehicleFormValues {
  const values = {
    ...emptyVehicleFormValues(),
    vehicle_type_name: typeName,
    registration_number: vehicle.registration_number,
    season_parking: vehicle.season_parking,
    is_active: vehicle.is_active,
  };
  delete values.branch_id;
  for (const field of [...OPTIONAL_FIELDS, ...SEASON_PARKING_FIELDS]) {
    values[field] = toFormValue(vehicle[field]);
  }
  return values;
}

/**
 * Build the POST /vehicles body. Blank optional fields are omitted entirely
 * (rather than sent as `null`), and `branch_id` is included only when the caller
 * is a ROOT_ADMIN — a branch ADMIN must not send it at all.
 */
export function buildVehicleCreate(
  values: VehicleFormValues,
  options: { includeBranchId: boolean }
): VehicleCreate {
  const body: VehicleCreate = {
    vehicle_type_name: values.vehicle_type_name.trim(),
    registration_number: values.registration_number.trim(),
    season_parking: values.season_parking,
  };

  if (options.includeBranchId && values.branch_id) {
    body.branch_id = values.branch_id;
  }

  const optional: readonly OptionalField[] = values.season_parking
    ? [...OPTIONAL_FIELDS, ...SEASON_PARKING_FIELDS]
    : OPTIONAL_FIELDS;
  for (const field of optional) {
    const value = values[field].trim();
    if (value) body[field] = value;
  }
  return body;
}

/**
 * Diff `values` against the vehicle they were loaded from and return only what
 * changed:
 *
 * - unchanged field -> key omitted, so the server keeps the stored value;
 * - cleared optional field -> key sent as `null`, so the server clears it;
 * - vehicle type -> sent by name only when it names a different type;
 * - `registration_number` -> sent only when non-blank and actually different
 *   (never `null`, which the API rejects with 422);
 * - `season_parking` / `is_active` -> sent only when toggled. Turning season
 *   parking off lets the server clear its location and dates.
 *
 * An empty result means there is nothing to save.
 */
export function buildVehiclePatch(
  vehicle: Vehicle,
  values: VehicleFormValues,
  currentTypeName: string
): VehicleUpdate {
  const patch: VehicleUpdate = {};

  // --- Required fields: change-only, never null. ---
  const typeName = values.vehicle_type_name.trim();
  if (typeName && normalizeTypeName(typeName) !== normalizeTypeName(currentTypeName)) {
    patch.vehicle_type_name = typeName;
  }

  const registration = values.registration_number.trim();
  if (
    registration &&
    normalizeRegistrationNumber(registration) !==
      normalizeRegistrationNumber(vehicle.registration_number)
  ) {
    // Sent as typed — the server normalizes and returns the canonical value.
    patch.registration_number = registration;
  }

  // --- Nullable fields: "" means "clear it". ---
  const optional: readonly OptionalField[] = values.season_parking
    ? [...OPTIONAL_FIELDS, ...SEASON_PARKING_FIELDS]
    : OPTIONAL_FIELDS;
  for (const field of optional) {
    const next = values[field].trim();
    if (next !== (vehicle[field] ?? '')) {
      patch[field] = next === '' ? null : next;
    }
  }

  // --- Toggles: change-only, never null. ---
  if (values.season_parking !== vehicle.season_parking) {
    patch.season_parking = values.season_parking;
  }
  if (values.is_active !== vehicle.is_active) {
    patch.is_active = values.is_active;
  }

  return patch;
}

/** Whether a patch body would actually change anything. */
export function isEmptyPatch(patch: VehicleUpdate): boolean {
  return Object.keys(patch).length === 0;
}
