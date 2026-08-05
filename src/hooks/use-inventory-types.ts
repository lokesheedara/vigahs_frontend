// hooks/use-inventory-types.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createInventoryType, listInventoryTypes } from '@/src/lib/api/inventories';
import { queryKeys } from '@/src/lib/api/query-keys';
import type { InventoryType, InventoryTypeCreate } from '@/src/types/inventory';

/**
 * List inventory types. They are org-wide, so every authenticated user sees the
 * same set — pass `active_only: true` for pickers (an item can only be
 * registered against an active type), and `false` for the management table.
 */
export function useInventoryTypes(activeOnly?: boolean) {
  return useQuery<InventoryType[]>({
    queryKey: queryKeys.inventoryTypes.list(activeOnly),
    queryFn: () => listInventoryTypes({ active_only: activeOnly }),
  });
}

interface UseCreateInventoryTypeOptions {
  onSuccess?: (inventoryType: InventoryType) => void;
  onError?: (error: unknown) => void;
}

/**
 * Create an inventory type (ROOT_ADMIN only). On success every types query is
 * invalidated so the new type appears in the table and in every picker.
 */
export function useCreateInventoryType(options: UseCreateInventoryTypeOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<InventoryType, unknown, InventoryTypeCreate>({
    mutationFn: createInventoryType,
    onSuccess: (inventoryType) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventoryTypes.all });
      options.onSuccess?.(inventoryType);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}
