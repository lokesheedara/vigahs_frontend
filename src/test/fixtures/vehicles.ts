// test/fixtures/vehicles.ts
import type { Vehicle, VehicleType } from '@/src/types/vehicle';

// Branches are shared with the inventory fixtures.
export { BRANCHES } from './branches';

export const BIKE_TYPE: VehicleType = {
  id: 'type-bike',
  name: 'bike',
  description: 'Two wheeler',
  is_active: true,
  created_at: '2026-01-02T10:00:00+05:30',
};

export const VAN_TYPE: VehicleType = {
  id: 'type-van',
  name: 'van',
  description: null,
  is_active: true,
  created_at: '2026-01-03T10:00:00+05:30',
};

export const RETIRED_TYPE: VehicleType = {
  id: 'type-rickshaw',
  name: 'rickshaw',
  description: 'No longer used',
  is_active: false,
  created_at: '2026-01-04T10:00:00+05:30',
};

/**
 * A fully populated vehicle. Every nullable field carries a value so a patch test
 * can prove that untouched fields are left out of the body instead of being
 * nulled — money fields are decimal *strings*, exactly as the API sends them.
 */
export const VEHICLE_FULL: Vehicle = {
  id: 'vehicle-1',
  branch_id: 'branch-1',
  vehicle_type_id: BIKE_TYPE.id,
  registration_number: 'KA01AB1234',
  make: 'Honda',
  model: 'Activa',
  purchase_date: '2025-01-15',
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
  created_at: '2026-08-04T22:01:10.367997+05:30',
  updated_at: '2026-08-04T22:01:10.367997+05:30',
};

/** A vehicle with every optional field left unset. */
export const VEHICLE_SPARSE: Vehicle = {
  id: 'vehicle-2',
  branch_id: 'branch-2',
  vehicle_type_id: VAN_TYPE.id,
  registration_number: 'KA09XY5555',
  make: null,
  model: null,
  purchase_date: null,
  monthly_installment: null,
  loan_remaining: null,
  last_inspection_date: null,
  iu_label_no: null,
  road_tax_expiry: null,
  insurer: null,
  insurance_policy_no: null,
  insurance_expiry: null,
  season_parking: false,
  season_parking_location: null,
  season_parking_start: null,
  season_parking_end: null,
  notes: null,
  is_active: false,
  created_at: '2026-08-03T09:15:00+05:30',
  updated_at: '2026-08-03T09:15:00+05:30',
};
