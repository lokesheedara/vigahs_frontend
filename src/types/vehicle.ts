// types/vehicle.ts

/**
 * An org-wide vehicle type (e.g. "bike", "van"), shared by every branch.
 *
 * The server lowercases and whitespace-collapses `name`, so `" BiKe "` is
 * stored — and returned — as `"bike"`. Always render what the API returns.
 */
export interface VehicleType {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  /** ISO 8601 timestamp */
  created_at: string;
}

/** Payload for POST /vehicle-types (any admin). */
export interface VehicleTypeCreate {
  /** 1–60 chars */
  name: string;
  /** max 255 chars */
  description?: string;
}

/** Query params accepted by GET /vehicle-types. */
export interface VehicleTypeListParams {
  active_only?: boolean;
}

/**
 * A single vehicle record (VehicleOut).
 *
 * NOTE: `monthly_installment` and `loan_remaining` are server-side Decimals and therefore serialized as a
 * JSON *string* (`"4500.50"`), not a number. Keep it a string end-to-end —
 * format it for display (see `formatEmiAmount`) instead of doing float math on
 * it, so the exact value round-trips back to the API untouched.
 */
export interface Vehicle {
  id: string;
  branch_id: string;
  vehicle_type_id: string;
  /**
   * The vehicle number (labelled "Vehicle number"). Normalized by the server:
   * spaces/hyphens stripped, upper-cased.
   */
  registration_number: string;
  make: string | null;
  model: string | null;
  /** YYYY-MM-DD */
  purchase_date: string | null;
  /** Decimal-as-string, e.g. "4500.50" */
  monthly_installment: string | null;
  /** Outstanding loan amount, decimal-as-string. */
  loan_remaining: string | null;
  /** YYYY-MM-DD */
  last_inspection_date: string | null;
  iu_label_no: string | null;
  /** YYYY-MM-DD */
  road_tax_expiry: string | null;
  insurer: string | null;
  insurance_policy_no: string | null;
  /** YYYY-MM-DD */
  insurance_expiry: string | null;
  season_parking: boolean;
  season_parking_location: string | null;
  /** YYYY-MM-DD */
  season_parking_start: string | null;
  /** YYYY-MM-DD */
  season_parking_end: string | null;
  notes: string | null;
  is_active: boolean;
  /** ISO 8601 timestamp */
  created_at: string;
  /** ISO 8601 timestamp */
  updated_at: string;
}

/**
 * Payload for POST /vehicles. Optional fields are omitted when blank. Give the
 * type as `vehicle_type_id`, or as `vehicle_type_name` to pick a type by name
 * (a new name adds it to the shared list) — exactly one of the two.
 */
export interface VehicleCreate {
  vehicle_type_id?: string;
  vehicle_type_name?: string;
  /** 1–32 chars; the server normalizes it. */
  registration_number: string;
  /** REQUIRED for ROOT_ADMIN, must be omitted for a branch ADMIN. */
  branch_id?: string;
  make?: string;
  model?: string;
  /** YYYY-MM-DD */
  purchase_date?: string;
  /** Decimal-as-string, >= 0, max 2 decimal places */
  monthly_installment?: string;
  /** Decimal-as-string, >= 0, max 2 decimal places */
  loan_remaining?: string;
  /** YYYY-MM-DD */
  last_inspection_date?: string;
  iu_label_no?: string;
  road_tax_expiry?: string;
  insurer?: string;
  insurance_policy_no?: string;
  insurance_expiry?: string;
  season_parking?: boolean;
  season_parking_location?: string;
  season_parking_start?: string;
  season_parking_end?: string;
  /** max 500 chars */
  notes?: string;
}

/**
 * Payload for PATCH /vehicles/{id}.
 *
 * The server distinguishes **omitted** from **explicit null**: a key that is
 * absent keeps its stored value, while `null` *clears* the stored value. So
 * only ever send keys that actually changed — build the body with
 * `buildVehiclePatch` rather than serializing a whole form.
 *
 * `vehicle_type_id`, `registration_number` and `is_active` may never be null
 * (the API answers 422).
 */
export interface VehicleUpdate {
  vehicle_type_id?: string;
  /** Pick (or add) the type by name instead of id. */
  vehicle_type_name?: string;
  registration_number?: string;
  make?: string | null;
  model?: string | null;
  purchase_date?: string | null;
  monthly_installment?: string | null;
  loan_remaining?: string | null;
  last_inspection_date?: string | null;
  iu_label_no?: string | null;
  road_tax_expiry?: string | null;
  insurer?: string | null;
  insurance_policy_no?: string | null;
  insurance_expiry?: string | null;
  season_parking?: boolean;
  season_parking_location?: string | null;
  season_parking_start?: string | null;
  season_parking_end?: string | null;
  notes?: string | null;
  is_active?: boolean;
}

/** Query params accepted by GET /vehicles. */
export interface VehicleListParams {
  vehicle_type_id?: string;
  /** root-only branch filter; ignored for branch admins. */
  branch_id?: string;
  active_only?: boolean;
  /** >= 1 */
  page?: number;
  /** 1–100, default 20 */
  page_size?: number;
}

/** Paginated list envelope returned by GET /vehicles (newest first). */
export interface VehicleListResponse {
  items: Vehicle[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}
