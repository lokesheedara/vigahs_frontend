// patch.test.ts — PATCH diff semantics for vehicles.
import { describe, expect, it } from 'vitest';

import {
  buildVehicleCreate,
  buildVehiclePatch,
  emptyVehicleFormValues,
  isEmptyPatch,
  vehicleToFormValues,
} from './patch';
import { VEHICLE_FULL, VEHICLE_SPARSE } from '@/src/test/fixtures/vehicles';

describe('vehicleToFormValues', () => {
  it('copies every value verbatim, nulls becoming empty strings', () => {
    expect(vehicleToFormValues(VEHICLE_FULL)).toEqual({
      vehicle_type_id: 'type-bike',
      registration_number: 'KA01AB1234',
      make: 'Honda',
      model: 'Activa',
      purchase_date: '2025-01-15',
      // Kept as the exact decimal string the API sent — never parsed to a float.
      emi_per_month: '4500.50',
      emis_remaining: '18',
      last_inspection_date: '2026-06-01',
      notes: 'Serviced at 10,000 km',
      is_active: true,
    });
  });

  it('maps unset fields to empty strings', () => {
    expect(vehicleToFormValues(VEHICLE_SPARSE)).toMatchObject({
      make: '',
      model: '',
      purchase_date: '',
      emi_per_month: '',
      emis_remaining: '',
      last_inspection_date: '',
      notes: '',
      is_active: false,
    });
  });
});

describe('buildVehiclePatch', () => {
  it('sends nothing when the form is untouched', () => {
    const patch = buildVehiclePatch(VEHICLE_FULL, vehicleToFormValues(VEHICLE_FULL));
    expect(patch).toEqual({});
    expect(isEmptyPatch(patch)).toBe(true);
  });

  it('sends only the changed field and leaves every other value alone', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    const patch = buildVehiclePatch(VEHICLE_FULL, {
      ...values,
      last_inspection_date: '2026-08-04',
    });

    expect(patch).toEqual({ last_inspection_date: '2026-08-04' });
    // Nothing else may appear — an omitted key is what preserves stored data.
    expect(Object.keys(patch)).toHaveLength(1);
  });

  it('never nulls out stored values just because other inputs were not touched', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    const patch = buildVehiclePatch(VEHICLE_FULL, { ...values, emis_remaining: '17' });

    expect(patch).toEqual({ emis_remaining: 17 });
    for (const field of ['make', 'model', 'purchase_date', 'emi_per_month', 'notes'] as const) {
      expect(patch).not.toHaveProperty(field);
    }
  });

  it('sends an explicit null for an optional field the user cleared', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    const patch = buildVehiclePatch(VEHICLE_FULL, { ...values, notes: '', make: '' });

    expect(patch).toEqual({ notes: null, make: null });
  });

  it('sends null for a cleared emis_remaining and a number when set', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    expect(buildVehiclePatch(VEHICLE_FULL, { ...values, emis_remaining: '' })).toEqual({
      emis_remaining: null,
    });
    expect(buildVehiclePatch(VEHICLE_FULL, { ...values, emis_remaining: '0' })).toEqual({
      emis_remaining: 0,
    });
  });

  it('keeps emi_per_month a string so the exact decimal round-trips', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    const patch = buildVehiclePatch(VEHICLE_FULL, { ...values, emi_per_month: '4500.55' });

    expect(patch).toEqual({ emi_per_month: '4500.55' });
    expect(typeof patch.emi_per_month).toBe('string');
  });

  it('does not resend a registration number that only differs in case or spacing', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    // The server stores "KA01AB1234"; these are the same value to it.
    expect(buildVehiclePatch(VEHICLE_FULL, { ...values, registration_number: 'ka-01 ab 1234' }))
      .toEqual({});
    expect(buildVehiclePatch(VEHICLE_FULL, { ...values, registration_number: 'KA01AB1234' }))
      .toEqual({});
  });

  it('sends a genuinely changed registration number as typed', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    const patch = buildVehiclePatch(VEHICLE_FULL, {
      ...values,
      registration_number: 'ka-05 zz 9999',
    });

    // Sent as typed; the server normalizes and returns the canonical value.
    expect(patch).toEqual({ registration_number: 'ka-05 zz 9999' });
  });

  it('never sends null for the fields the API rejects as null', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    const patch = buildVehiclePatch(VEHICLE_FULL, {
      ...values,
      vehicle_type_id: '',
      registration_number: '',
    });

    expect(patch).toEqual({});
  });

  it('sends is_active only when it was toggled', () => {
    const values = vehicleToFormValues(VEHICLE_FULL);
    expect(buildVehiclePatch(VEHICLE_FULL, { ...values, is_active: true })).toEqual({});
    expect(buildVehiclePatch(VEHICLE_FULL, { ...values, is_active: false })).toEqual({
      is_active: false,
    });
  });

  it('does not re-null fields that are already unset', () => {
    const patch = buildVehiclePatch(VEHICLE_SPARSE, {
      ...vehicleToFormValues(VEHICLE_SPARSE),
      make: 'Tata',
    });

    expect(patch).toEqual({ make: 'Tata' });
  });

  it('sends a changed vehicle type', () => {
    const patch = buildVehiclePatch(VEHICLE_FULL, {
      ...vehicleToFormValues(VEHICLE_FULL),
      vehicle_type_id: 'type-van',
    });

    expect(patch).toEqual({ vehicle_type_id: 'type-van' });
  });
});

describe('buildVehicleCreate', () => {
  const filled = {
    ...emptyVehicleFormValues(),
    vehicle_type_id: 'type-bike',
    registration_number: '  ka-01 ab 1234 ',
    branch_id: 'branch-1',
    make: 'Honda',
    emi_per_month: '4500.50',
    emis_remaining: '18',
  };

  it('includes branch_id for a root admin', () => {
    expect(buildVehicleCreate(filled, { includeBranchId: true })).toEqual({
      vehicle_type_id: 'type-bike',
      registration_number: 'ka-01 ab 1234',
      branch_id: 'branch-1',
      make: 'Honda',
      emi_per_month: '4500.50',
      emis_remaining: 18,
    });
  });

  it('omits branch_id entirely for a branch admin', () => {
    const body = buildVehicleCreate(filled, { includeBranchId: false });

    expect(body).not.toHaveProperty('branch_id');
    expect(body.registration_number).toBe('ka-01 ab 1234');
  });

  it('omits blank optional fields rather than sending null', () => {
    const body = buildVehicleCreate(
      {
        ...emptyVehicleFormValues(),
        vehicle_type_id: 'type-bike',
        registration_number: 'KA01AB1234',
      },
      { includeBranchId: false },
    );

    expect(body).toEqual({
      vehicle_type_id: 'type-bike',
      registration_number: 'KA01AB1234',
    });
  });

  it('sends emis_remaining of 0 rather than dropping it', () => {
    const body = buildVehicleCreate(
      { ...filled, emis_remaining: '0' },
      { includeBranchId: false },
    );

    expect(body.emis_remaining).toBe(0);
  });
});
