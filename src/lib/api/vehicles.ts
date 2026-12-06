// lib/api/vehicles.ts
import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import type {
  Vehicle,
  VehicleCreate,
  VehicleListParams,
  VehicleListResponse,
  VehicleType,
  VehicleTypeCreate,
  VehicleTypeListParams,
  VehicleUpdate,
} from '@/src/types/vehicle';

/* --------------------------- Vehicle types -------------------------------- */
/* Org-wide and shared by every branch. Create + list only — the API has no
   update or delete endpoint for types. */

/** GET /vehicle-types — any authenticated user. */
export async function listVehicleTypes(
  params: VehicleTypeListParams = {}
): Promise<VehicleType[]> {
  return apiClient.get<VehicleType[]>(API_ENDPOINTS.VEHICLE_TYPES.ROOT, {
    params: params.active_only === undefined ? {} : { active_only: params.active_only },
  });
}

/** POST /vehicle-types — ROOT_ADMIN or branch ADMIN. 409 when the name already exists. */
export async function createVehicleType(data: VehicleTypeCreate): Promise<VehicleType> {
  return apiClient.post<VehicleType>(API_ENDPOINTS.VEHICLE_TYPES.ROOT, data);
}

/* ------------------------------ Vehicles ---------------------------------- */

/**
 * Build the query object for GET /vehicles, omitting empty/undefined values so
 * we never send blank params.
 */
function buildListQuery(params: VehicleListParams): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = {};
  if (params.vehicle_type_id) query.vehicle_type_id = params.vehicle_type_id;
  // Ignored by the server for branch admins — they always get their own branch.
  if (params.branch_id) query.branch_id = params.branch_id;
  if (params.active_only !== undefined) query.active_only = params.active_only;
  if (params.page) query.page = params.page;
  if (params.page_size) query.page_size = params.page_size;
  return query;
}

/** GET /vehicles — paginated, filtered list (newest first). */
export async function listVehicles(
  params: VehicleListParams = {}
): Promise<VehicleListResponse> {
  return apiClient.get<VehicleListResponse>(API_ENDPOINTS.VEHICLES.ROOT, {
    params: buildListQuery(params),
  });
}

/** GET /vehicles/{id} — a single vehicle. */
export async function getVehicle(id: string): Promise<Vehicle> {
  return apiClient.get<Vehicle>(API_ENDPOINTS.VEHICLES.DETAIL(id));
}

/**
 * POST /vehicles — register a vehicle.
 *
 * `branch_id` is required for ROOT_ADMIN and must be absent for a branch ADMIN;
 * callers decide which, based on the current user's role.
 */
export async function createVehicle(data: VehicleCreate): Promise<Vehicle> {
  return apiClient.post<Vehicle>(API_ENDPOINTS.VEHICLES.ROOT, data);
}

/**
 * PATCH /vehicles/{id} — partial update.
 *
 * `data` must contain *only* the fields that changed: an omitted key keeps its
 * stored value while an explicit `null` clears it. Use `buildVehiclePatch` to
 * derive the body from the loaded vehicle instead of serializing a whole form.
 */
export async function updateVehicle(id: string, data: VehicleUpdate): Promise<Vehicle> {
  return apiClient.patch<Vehicle>(API_ENDPOINTS.VEHICLES.DETAIL(id), data);
}

/** DELETE /vehicles/{id} — hard delete, 204 No Content. */
export async function deleteVehicle(id: string): Promise<void> {
  await apiClient.delete<void>(API_ENDPOINTS.VEHICLES.DETAIL(id));
}
