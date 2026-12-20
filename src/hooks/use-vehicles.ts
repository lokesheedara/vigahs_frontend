// hooks/use-vehicles.ts
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createVehicle,
  deleteVehicle,
  getVehicle,
  listVehicles,
  updateVehicle,
} from '@/src/lib/api/vehicles';
import { queryKeys } from '@/src/lib/api/query-keys';
import type {
  Vehicle,
  VehicleCreate,
  VehicleListParams,
  VehicleListResponse,
  VehicleUpdate,
} from '@/src/types/vehicle';

/**
 * Fetch a paginated, filtered page of vehicles.
 *
 * `keepPreviousData` keeps the current page visible while the next page or a
 * changed filter loads, avoiding a flash back to a loading state. `branch_id` is
 * ignored server-side for branch admins — they always get their own branch.
 */
export function useVehicles(params: VehicleListParams) {
  return useQuery<VehicleListResponse>({
    queryKey: queryKeys.vehicles.list(params),
    queryFn: () => listVehicles(params),
    placeholderData: keepPreviousData,
  });
}

/** Fetch a single vehicle by id. */
export function useVehicle(id: string | undefined) {
  return useQuery<Vehicle>({
    queryKey: queryKeys.vehicles.detail(id ?? ''),
    queryFn: () => getVehicle(id as string),
    enabled: Boolean(id),
  });
}

interface UseCreateVehicleOptions {
  onSuccess?: (vehicle: Vehicle) => void;
  onError?: (error: unknown) => void;
}

/**
 * Register a vehicle. On success every vehicle list is invalidated so the new
 * record appears (and totals/pages recompute).
 */
export function useCreateVehicle(options: UseCreateVehicleOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<Vehicle, unknown, VehicleCreate>({
    mutationFn: createVehicle,
    onSuccess: (vehicle) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
      // A type typed in by name may have just been added to the shared list.
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicleTypes.all });
      options.onSuccess?.(vehicle);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

interface UseUpdateVehicleOptions {
  onSuccess?: (vehicle: Vehicle) => void;
  onError?: (error: unknown) => void;
}

/**
 * PATCH a vehicle. The payload must be a diff of the fields that actually
 * changed (see `buildVehiclePatch`) — an omitted key keeps its stored value,
 * while an explicit `null` clears it.
 *
 * The server normalizes what it stores (registration numbers get upper-cased and
 * stripped), so its response — not the submitted form — seeds the detail cache.
 */
export function useUpdateVehicle(id: string, options: UseUpdateVehicleOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<Vehicle, unknown, VehicleUpdate>({
    mutationFn: (data: VehicleUpdate) => updateVehicle(id, data),
    onSuccess: (vehicle, data) => {
      queryClient.setQueryData(queryKeys.vehicles.detail(vehicle.id), vehicle);
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
      if (data.vehicle_type_name) {
        queryClient.invalidateQueries({ queryKey: queryKeys.vehicleTypes.all });
      }
      options.onSuccess?.(vehicle);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

interface UseDeleteVehicleOptions {
  onSuccess?: (id: string) => void;
  onError?: (error: unknown, id: string) => void;
}

/**
 * Hard-delete a vehicle. On success the detail entry is dropped and every
 * vehicle list is invalidated so the record disappears.
 */
export function useDeleteVehicle(options: UseDeleteVehicleOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id: string) => deleteVehicle(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.vehicles.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
      options.onSuccess?.(id);
    },
    onError: (error, id) => {
      options.onError?.(error, id);
    },
  });
}
