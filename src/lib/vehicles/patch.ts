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
  vehicle_type_id: string;
  registration_number: string;
  /** ROOT_ADMIN only — collected on register, never sent on update. */
  branch_id?: string;
  make: string;
  model: string;
  purchase_date: string;
  /** Decimal-as-string, kept verbatim so the exact value round-trips. */
  emi_per_month: string;
  emis_remaining: string;
  last_inspection_date: string;
  notes: string;
  is_active: boolean;
}

/** Blank form values for the register form. */
export function emptyVehicleFormValues(): VehicleFormValues {
  return {
    vehicle_type_id: '',
    registration_number: '',
    branch_id: '',
    make: '',
    model: '',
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
 * Seed form values from a loaded vehicle. Values are copied verbatim (including
 * `emi_per_month`'s decimal string) so an untouched field compares equal to the
 * stored one and stays out of the patch body.
 */
export function vehicleToFormValues(vehicle: Vehicle): VehicleFormValues {
  return {
    vehicle_type_id: vehicle.vehicle_type_id,
    registration_number: vehicle.registration_number,
    make: toFormValue(vehicle.make),
    model: toFormValue(vehicle.model),
    purchase_date: toFormValue(vehicle.purchase_date),
    emi_per_month: toFormValue(vehicle.emi_per_month),
    emis_remaining: toFormValue(vehicle.emis_remaining),
    last_inspection_date: toFormValue(vehicle.last_inspection_date),
    notes: toFormValue(vehicle.notes),
    is_active: vehicle.is_active,
  };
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
    vehicle_type_id: values.vehicle_type_id,
    registration_number: values.registration_number.trim(),
  };

  if (options.includeBranchId && values.branch_id) {
    body.branch_id = values.branch_id;
  }

  const make = values.make.trim();
  if (make) body.make = make;

  const model = values.model.trim();
  if (model) body.model = model;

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
 * Diff `values` against the vehicle they were loaded from and return only what
 * changed:
 *
 * - unchanged field -> key omitted, so the server keeps the stored value;
 * - cleared optional field -> key sent as `null`, so the server clears it;
 * - `vehicle_type_id` / `registration_number` -> sent only when non-blank and
 *   actually different (never `null`, which the API rejects with 422);
 * - `is_active` -> sent only when toggled (never `null`).
 *
 * An empty result means there is nothing to save.
 */
export function buildVehiclePatch(
  vehicle: Vehicle,
  values: VehicleFormValues
): VehicleUpdate {
  const patch: VehicleUpdate = {};

  // --- Required fields: change-only, never null. ---
  if (values.vehicle_type_id && values.vehicle_type_id !== vehicle.vehicle_type_id) {
    patch.vehicle_type_id = values.vehicle_type_id;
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

  // --- Nullable text fields: "" means "clear it". ---
  const nullableText = [
    ['make', values.make.trim(), vehicle.make],
    ['model', values.model.trim(), vehicle.model],
    ['purchase_date', values.purchase_date.trim(), vehicle.purchase_date],
    ['emi_per_month', values.emi_per_month.trim(), vehicle.emi_per_month],
    ['last_inspection_date', values.last_inspection_date.trim(), vehicle.last_inspection_date],
    ['notes', values.notes.trim(), vehicle.notes],
  ] as const;

  for (const [field, next, current] of nullableText) {
    if (next !== (current ?? '')) {
      patch[field] = next === '' ? null : next;
    }
  }

  // --- Nullable integer field. ---
  const emisRemaining = values.emis_remaining.trim();
  if (emisRemaining !== toFormValue(vehicle.emis_remaining)) {
    patch.emis_remaining = emisRemaining === '' ? null : Number(emisRemaining);
  }

  // --- Status: change-only, never null. ---
  if (values.is_active !== vehicle.is_active) {
    patch.is_active = values.is_active;
  }

  return patch;
}

/** Whether a patch body would actually change anything. */
export function isEmptyPatch(patch: VehicleUpdate): boolean {
  return Object.keys(patch).length === 0;
}
