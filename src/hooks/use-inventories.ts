// hooks/use-inventories.ts
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createInventoryItem,
  deleteInventoryItem,
  getInventoryItem,
  listInventoryItems,
  updateInventoryItem,
} from '@/src/lib/api/inventories';
import { queryKeys } from '@/src/lib/api/query-keys';
import type {
  InventoryItem,
  InventoryItemCreate,
  InventoryItemListParams,
  InventoryItemListResponse,
  InventoryItemUpdate,
} from '@/src/types/inventory';

/**
 * Fetch a paginated, filtered page of inventory items.
 *
 * `keepPreviousData` keeps the current page visible while the next page or a
 * changed filter loads, avoiding a flash back to a loading state. `branch_id` is
 * ignored server-side for branch admins — they always get their own branch.
 */
export function useInventoryItems(params: InventoryItemListParams) {
  return useQuery<InventoryItemListResponse>({
    queryKey: queryKeys.inventories.list(params),
    queryFn: () => listInventoryItems(params),
    placeholderData: keepPreviousData,
  });
}

/** Fetch a single inventory item by id. */
export function useInventoryItem(id: string | undefined) {
  return useQuery<InventoryItem>({
    queryKey: queryKeys.inventories.detail(id ?? ''),
    queryFn: () => getInventoryItem(id as string),
    enabled: Boolean(id),
  });
}

interface UseCreateInventoryItemOptions {
  onSuccess?: (item: InventoryItem) => void;
  onError?: (error: unknown) => void;
}

/**
 * Register an inventory item. On success every inventory list is invalidated so
 * the new record appears (and totals/pages recompute).
 */
export function useCreateInventoryItem(options: UseCreateInventoryItemOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<InventoryItem, unknown, InventoryItemCreate>({
    mutationFn: createInventoryItem,
    onSuccess: (item) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventories.all });
      options.onSuccess?.(item);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

interface UseUpdateInventoryItemOptions {
  onSuccess?: (item: InventoryItem) => void;
  onError?: (error: unknown) => void;
}

/**
 * PATCH an inventory item. The payload must be a diff of the fields that
 * actually changed (see `buildInventoryItemPatch`) — an omitted key keeps its
 * stored value, while an explicit `null` clears it.
 *
 * The server's response — not the submitted form — seeds the detail cache, so
 * whatever it normalized is what gets rendered.
 */
export function useUpdateInventoryItem(
  id: string,
  options: UseUpdateInventoryItemOptions = {}
) {
  const queryClient = useQueryClient();

  return useMutation<InventoryItem, unknown, InventoryItemUpdate>({
    mutationFn: (data: InventoryItemUpdate) => updateInventoryItem(id, data),
    onSuccess: (item) => {
      queryClient.setQueryData(queryKeys.inventories.detail(item.id), item);
      queryClient.invalidateQueries({ queryKey: queryKeys.inventories.all });
      options.onSuccess?.(item);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

interface UseDeleteInventoryItemOptions {
  onSuccess?: (id: string) => void;
  onError?: (error: unknown, id: string) => void;
}

/**
 * Hard-delete an inventory item. On success the detail entry is dropped and
 * every inventory list is invalidated so the record disappears.
 */
export function useDeleteInventoryItem(options: UseDeleteInventoryItemOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id: string) => deleteInventoryItem(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.inventories.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.inventories.all });
      options.onSuccess?.(id);
    },
    onError: (error, id) => {
      options.onError?.(error, id);
    },
  });
}
