// patch.test.ts — PATCH diff semantics for vehicles.
import { describe, expect, it } from 'vitest';

import {
  buildVehicleCreate,
  buildVehiclePatch,
  emptyVehicleFormValues,
  isEmptyPatch,
  normalizeTypeName,
  vehicleToFormValues,
} from './patch';
import { VEHICLE_FULL, VEHICLE_SPARSE } from '@/src/test/fixtures/vehicles';

const FULL_TYPE = 'bike';
const full = () => vehicleToFormValues(VEHICLE_FULL, FULL_TYPE);
const patchFull = (changes: Partial<ReturnType<typeof full>>) =>
  buildVehiclePatch(VEHICLE_FULL, { ...full(), ...changes }, FULL_TYPE);

describe('vehicleToFormValues', () => {
  it('copies every value verbatim, nulls becoming empty strings', () => {
    expect(full()).toEqual({
      vehicle_type_name: 'bike',
      registration_number: 'KA01AB1234',
      make: 'Honda',
      model: 'Activa',
      purchase_date: '2025-01-15',
      // Kept as the exact decimal strings the API sent — never parsed to floats.
      monthly_installment: '4500.50',
      loan_remaining: '81009.00',
      last_inspection_date: '2026-06-01',
      iu_label_no: 'IU-1234567',
      road_tax_expiry: '2027-03-01',
      insurer: 'NTUC Income',
      insurance_policy_no: 'POL-778',
      insurance_expiry: '2027-02-01',
      season_parking: true,
      season_parking_location: 'Blk 5 carpark',
      season_parking_start: '2026-01-01',
      season_parking_end: '2026-12-31',
      notes: 'Serviced at 10,000 km',
      is_active: true,
    });
  });

  it('maps unset fields to empty strings', () => {
    expect(vehicleToFormValues(VEHICLE_SPARSE, 'van')).toMatchObject({
      make: '',
      monthly_installment: '',
      loan_remaining: '',
      road_tax_expiry: '',
      insurer: '',
      season_parking: false,
      season_parking_location: '',
      notes: '',
      is_active: false,
    });
  });
});

describe('buildVehiclePatch', () => {
  it('sends nothing when the form is untouched', () => {
    const patch = patchFull({});
    expect(patch).toEqual({});
    expect(isEmptyPatch(patch)).toBe(true);
  });

  it('sends only the changed field and leaves every other value alone', () => {
    const patch = patchFull({ last_inspection_date: '2026-08-04' });
    expect(patch).toEqual({ last_inspection_date: '2026-08-04' });
  });

  it('sends an explicit null for an optional field the user cleared', () => {
    expect(patchFull({ notes: '', insurer: '' })).toEqual({ notes: null, insurer: null });
  });

  it('keeps money as strings so the exact decimal round-trips', () => {
    const patch = patchFull({ monthly_installment: '4500.55', loan_remaining: '' });
    expect(patch).toEqual({ monthly_installment: '4500.55', loan_remaining: null });
    expect(typeof patch.monthly_installment).toBe('string');
  });

  it('does not resend a vehicle number that only differs in case or spacing', () => {
    expect(patchFull({ registration_number: 'ka-01 ab 1234' })).toEqual({});
  });

  it('sends a genuinely changed vehicle number as typed', () => {
    expect(patchFull({ registration_number: 'ka-05 zz 9999' })).toEqual({
      registration_number: 'ka-05 zz 9999',
    });
  });

  it('never sends null for the fields the API rejects as null', () => {
    expect(patchFull({ vehicle_type_name: '', registration_number: '' })).toEqual({});
  });

  it('sends the type by name only when it names a different type', () => {
    expect(patchFull({ vehicle_type_name: '  BIKE ' })).toEqual({});
    expect(patchFull({ vehicle_type_name: 'Box van' })).toEqual({ vehicle_type_name: 'Box van' });
  });

  it('turning season parking off sends only the toggle', () => {
    // The server clears the location and period itself.
    expect(patchFull({ season_parking: false, season_parking_location: '' })).toEqual({
      season_parking: false,
    });
  });

  it('turning season parking on sends it with its details', () => {
    const patch = buildVehiclePatch(
      VEHICLE_SPARSE,
      {
        ...vehicleToFormValues(VEHICLE_SPARSE, 'van'),
        season_parking: true,
        season_parking_location: 'HDB carpark',
        season_parking_start: '2027-01-01',
      },
      'van',
    );
    expect(patch).toEqual({
      season_parking: true,
      season_parking_location: 'HDB carpark',
      season_parking_start: '2027-01-01',
    });
  });

  it('sends is_active only when it was toggled', () => {
    expect(patchFull({ is_active: true })).toEqual({});
    expect(patchFull({ is_active: false })).toEqual({ is_active: false });
  });

  it('does not re-null fields that are already unset', () => {
    const patch = buildVehiclePatch(
      VEHICLE_SPARSE,
      { ...vehicleToFormValues(VEHICLE_SPARSE, 'van'), make: 'Tata' },
      'van',
    );
    expect(patch).toEqual({ make: 'Tata' });
  });
});

describe('buildVehicleCreate', () => {
  const filled = {
    ...emptyVehicleFormValues(),
    vehicle_type_name: ' Lorry ',
    registration_number: '  ka-01 ab 1234 ',
    branch_id: 'branch-1',
    make: 'Honda',
    monthly_installment: '4500.50',
    loan_remaining: '0',
    road_tax_expiry: '2027-03-01',
  };

  it('includes branch_id for a root admin and names the type', () => {
    expect(buildVehicleCreate(filled, { includeBranchId: true })).toEqual({
      vehicle_type_name: 'Lorry',
      registration_number: 'ka-01 ab 1234',
      branch_id: 'branch-1',
      season_parking: false,
      make: 'Honda',
      monthly_installment: '4500.50',
      loan_remaining: '0',
      road_tax_expiry: '2027-03-01',
    });
  });

  it('omits branch_id entirely for a branch admin', () => {
    expect(buildVehicleCreate(filled, { includeBranchId: false })).not.toHaveProperty('branch_id');
  });

  it('drops season parking details when there is no season parking', () => {
    const body = buildVehicleCreate(
      { ...filled, season_parking_location: 'left over' },
      { includeBranchId: false },
    );
    expect(body).not.toHaveProperty('season_parking_location');
  });

  it('omits blank optional fields rather than sending null', () => {
    const body = buildVehicleCreate(
      { ...emptyVehicleFormValues(), vehicle_type_name: 'bike', registration_number: 'KA01AB1234' },
      { includeBranchId: false },
    );
    expect(body).toEqual({
      vehicle_type_name: 'bike',
      registration_number: 'KA01AB1234',
      season_parking: false,
    });
  });
});

describe('normalizeTypeName', () => {
  it('compares names the way the server stores them', () => {
    expect(normalizeTypeName('  Box   VAN ')).toBe('box van');
  });
});
