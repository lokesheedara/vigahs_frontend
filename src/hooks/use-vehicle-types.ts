// hooks/use-vehicle-types.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createVehicleType, listVehicleTypes } from '@/src/lib/api/vehicles';
import { queryKeys } from '@/src/lib/api/query-keys';
import type { VehicleType, VehicleTypeCreate } from '@/src/types/vehicle';

/**
 * List vehicle types. They are org-wide, so every authenticated user sees the
 * same set — pass `active_only: true` for pickers (a vehicle can only be
 * registered against an active type), and `false` for the management table.
 */
export function useVehicleTypes(activeOnly?: boolean) {
  return useQuery<VehicleType[]>({
    queryKey: queryKeys.vehicleTypes.list(activeOnly),
    queryFn: () => listVehicleTypes({ active_only: activeOnly }),
  });
}

interface UseCreateVehicleTypeOptions {
  onSuccess?: (vehicleType: VehicleType) => void;
  onError?: (error: unknown) => void;
}

/**
 * Create a vehicle type (ROOT_ADMIN only). On success every types query is
 * invalidated so the new type appears in the table and in every picker.
 */
export function useCreateVehicleType(options: UseCreateVehicleTypeOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<VehicleType, unknown, VehicleTypeCreate>({
    mutationFn: createVehicleType,
    onSuccess: (vehicleType) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicleTypes.all });
      options.onSuccess?.(vehicleType);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}
