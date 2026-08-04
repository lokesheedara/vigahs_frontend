// test/fixtures/vehicles.ts
import type { Branch } from '@/src/types/domain';
import type { Vehicle, VehicleType } from '@/src/types/vehicle';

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

export const BRANCHES: Branch[] = [
  {
    id: 'branch-1',
    name: 'Bengaluru HQ',
    address: '1 MG Road, Bengaluru',
    is_active: true,
    created_at: '2026-01-01T10:00:00+05:30',
  },
  {
    id: 'branch-2',
    name: 'Mysuru Depot',
    address: '5 Sayyaji Rao Rd, Mysuru',
    is_active: true,
    created_at: '2026-01-01T10:00:00+05:30',
  },
];

/**
 * A fully populated vehicle. Every nullable field carries a value so a patch test
 * can prove that untouched fields are left out of the body instead of being
 * nulled — `emi_per_month` is a decimal *string*, exactly as the API sends it.
 */
export const VEHICLE_FULL: Vehicle = {
  id: 'vehicle-1',
  branch_id: 'branch-1',
  vehicle_type_id: BIKE_TYPE.id,
  registration_number: 'KA01AB1234',
  make: 'Honda',
  model: 'Activa',
  purchase_date: '2025-01-15',
  emi_per_month: '4500.50',
  emis_remaining: 18,
  last_inspection_date: '2026-06-01',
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
  emi_per_month: null,
  emis_remaining: null,
  last_inspection_date: null,
  notes: null,
  is_active: false,
  created_at: '2026-08-03T09:15:00+05:30',
  updated_at: '2026-08-03T09:15:00+05:30',
};
