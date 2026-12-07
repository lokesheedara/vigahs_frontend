// hooks/use-petty-cash.ts
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createPettyCashEntry,
  deletePettyCashEntry,
  deletePettyCashReceipt,
  fetchPettyCashReceipt,
  getPettyCashBalance,
  getPettyCashEntry,
  listPettyCashEntries,
  updatePettyCashEntry,
  uploadPettyCashReceipt,
} from '@/src/lib/api/petty-cash';
import { queryKeys } from '@/src/lib/api/query-keys';
import type {
  PettyCashBalance,
  PettyCashBalanceParams,
  PettyCashEntry,
  PettyCashEntryCreate,
  PettyCashEntryListParams,
  PettyCashEntryListResponse,
  PettyCashEntryUpdate,
  PettyCashReceiptFile,
} from '@/src/types/petty-cash';

/**
 * Fetch a paginated, filtered page of petty cash entries.
 *
 * `keepPreviousData` keeps the current page visible while the next page or a
 * changed filter loads, avoiding a flash back to a loading state. `branch_id` is
 * ignored server-side for branch admins — they always get their own branch.
 */
export function usePettyCashEntries(params: PettyCashEntryListParams) {
  return useQuery<PettyCashEntryListResponse>({
    queryKey: queryKeys.pettyCash.list(params),
    queryFn: () => listPettyCashEntries(params),
    placeholderData: keepPreviousData,
  });
}

/**
 * Fetch petty cash totals, one row per branch.
 *
 * Pass the same branch/date filters as the list so the totals describe the rows
 * on screen. Previous data is kept while a filter change loads, so the figures
 * don't collapse to skeletons on every keystroke.
 */
export function usePettyCashBalance(params: PettyCashBalanceParams = {}) {
  return useQuery<PettyCashBalance[]>({
    queryKey: queryKeys.pettyCash.balance(params),
    queryFn: () => getPettyCashBalance(params),
    placeholderData: keepPreviousData,
  });
}

/** Fetch a single petty cash entry by id. */
export function usePettyCashEntry(id: string | undefined) {
  return useQuery<PettyCashEntry>({
    queryKey: queryKeys.pettyCash.detail(id ?? ''),
    queryFn: () => getPettyCashEntry(id as string),
    enabled: Boolean(id),
  });
}

interface UseCreatePettyCashEntryOptions {
  onSuccess?: (entry: PettyCashEntry) => void;
  onError?: (error: unknown) => void;
}

/**
 * Record a petty cash movement. On success every petty cash query is invalidated
 * so the new row appears and the balance totals recompute.
 */
export function useCreatePettyCashEntry(options: UseCreatePettyCashEntryOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<PettyCashEntry, unknown, PettyCashEntryCreate>({
    mutationFn: createPettyCashEntry,
    onSuccess: (entry) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pettyCash.all });
      options.onSuccess?.(entry);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

interface UseUpdatePettyCashEntryOptions {
  onSuccess?: (entry: PettyCashEntry) => void;
  onError?: (error: unknown) => void;
}

/**
 * PATCH a petty cash entry. The payload must be a diff of the fields that
 * actually changed (see `buildPettyCashEntryPatch`) — an omitted key keeps its
 * stored value, while an explicit `null` clears it.
 *
 * The server's response — not the submitted form — seeds the detail cache, so
 * whatever it normalized is what gets rendered. Correcting an amount moves the
 * branch balance, so the totals are invalidated too.
 */
export function useUpdatePettyCashEntry(
  id: string,
  options: UseUpdatePettyCashEntryOptions = {}
) {
  const queryClient = useQueryClient();

  return useMutation<PettyCashEntry, unknown, PettyCashEntryUpdate>({
    mutationFn: (data: PettyCashEntryUpdate) => updatePettyCashEntry(id, data),
    onSuccess: (entry) => {
      queryClient.setQueryData(queryKeys.pettyCash.detail(entry.id), entry);
      queryClient.invalidateQueries({ queryKey: queryKeys.pettyCash.all });
      options.onSuccess?.(entry);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

interface UseDeletePettyCashEntryOptions {
  onSuccess?: (id: string) => void;
  onError?: (error: unknown, id: string) => void;
}

/**
 * Hard-delete a petty cash entry. On success the detail entry is dropped and
 * every petty cash query is invalidated, so the row disappears and the balance
 * unwinds this movement.
 */
export function useDeletePettyCashEntry(options: UseDeletePettyCashEntryOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id: string) => deletePettyCashEntry(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.pettyCash.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.pettyCash.all });
      options.onSuccess?.(id);
    },
    onError: (error, id) => {
      options.onError?.(error, id);
    },
  });
}

interface UseReceiptMutationOptions {
  onSuccess?: (entry: PettyCashEntry) => void;
  onError?: (error: unknown) => void;
}

/**
 * Attach (or replace) an entry's receipt. The returned entry seeds the detail
 * cache and the lists are refreshed so their receipt markers update.
 */
export function useUploadPettyCashReceipt(options: UseReceiptMutationOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<PettyCashEntry, unknown, { id: string; file: File }>({
    mutationFn: ({ id, file }) => uploadPettyCashReceipt(id, file),
    onSuccess: (entry) => {
      queryClient.setQueryData(queryKeys.pettyCash.detail(entry.id), entry);
      queryClient.invalidateQueries({ queryKey: queryKeys.pettyCash.all });
      options.onSuccess?.(entry);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

/** Remove an entry's receipt; the entry itself is kept. */
export function useDeletePettyCashReceipt(options: UseReceiptMutationOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<PettyCashEntry, unknown, string>({
    mutationFn: (id: string) => deletePettyCashReceipt(id),
    onSuccess: (entry) => {
      queryClient.setQueryData(queryKeys.pettyCash.detail(entry.id), entry);
      queryClient.invalidateQueries({ queryKey: queryKeys.pettyCash.all });
      options.onSuccess?.(entry);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

/**
 * The receipt file of an entry, for previewing. Only fetched while `enabled`
 * (the preview is open) and only when the entry has a receipt.
 */
export function usePettyCashReceiptFile(entry: PettyCashEntry, enabled: boolean) {
  const hasReceipt = entry.receipt_filename !== null;
  return useQuery<PettyCashReceiptFile>({
    queryKey: queryKeys.pettyCash.receipt(
      entry.id,
      entry.receipt_filename ?? '',
      entry.receipt_size ?? 0
    ),
    queryFn: () => fetchPettyCashReceipt(entry.id),
    enabled: enabled && hasReceipt,
    staleTime: Infinity,
  });
}
