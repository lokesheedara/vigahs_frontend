// hooks/use-invoice-entries.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import {
  createInvoiceEntry,
  deleteInvoiceEntry,
  getInvoiceMonthlyTotals,
  getInvoiceRegister,
  linkInvoiceDocument,
  unlinkInvoiceDocument,
  updateInvoiceEntry,
} from '@/src/lib/api/invoice-entries';
import { queryKeys } from '@/src/lib/api/query-keys';
import type {
  InvoiceEntry,
  InvoiceEntryCreate,
  InvoiceEntryUpdate,
  InvoiceMonthlyParams,
  InvoiceMonthTotals,
  InvoiceRegister,
  InvoiceRegisterParams,
} from '@/src/types/invoice-entry';

/**
 * Register changes can move the Documents tab too (a link shows there), so
 * every register mutation refreshes both sides.
 */
function invalidateInvoiceData(queryClient: QueryClient): void {
  queryClient.invalidateQueries({ queryKey: queryKeys.invoiceEntries.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
}

interface MutationCallbacks<TResult> {
  onSuccess?: (result: TResult) => void;
  onError?: (error: unknown) => void;
}

/**
 * One year of the register with its totals row. Previous data is kept while a
 * new year or search loads, so the table doesn't collapse to skeletons.
 */
export function useInvoiceRegister(params: InvoiceRegisterParams) {
  return useQuery<InvoiceRegister>({
    queryKey: queryKeys.invoiceEntries.register(params),
    queryFn: () => getInvoiceRegister(params),
    placeholderData: keepPreviousData,
  });
}

/** Twelve monthly totals for the year (for the chart). */
export function useInvoiceMonthlyTotals(params: InvoiceMonthlyParams) {
  return useQuery<InvoiceMonthTotals[]>({
    queryKey: queryKeys.invoiceEntries.monthly(params),
    queryFn: () => getInvoiceMonthlyTotals(params),
    placeholderData: keepPreviousData,
  });
}

/** Shared shape of every register mutation: run, refresh, then call back. */
function useRegisterMutation<TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
  options: MutationCallbacks<TResult>
) {
  const queryClient = useQueryClient();
  return useMutation<TResult, unknown, TVariables>({
    mutationFn,
    onSuccess: (result) => {
      invalidateInvoiceData(queryClient);
      options.onSuccess?.(result);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}

/** Add a register line. */
export function useCreateInvoiceEntry(options: MutationCallbacks<InvoiceEntry> = {}) {
  return useRegisterMutation<InvoiceEntryCreate, InvoiceEntry>(createInvoiceEntry, options);
}

/** PATCH a register line with a diff of the changed fields. */
export function useUpdateInvoiceEntry(
  id: string,
  options: MutationCallbacks<InvoiceEntry> = {}
) {
  return useRegisterMutation<InvoiceEntryUpdate, InvoiceEntry>(
    (data) => updateInvoiceEntry(id, data),
    options
  );
}

/** Delete a register line by id. */
export function useDeleteInvoiceEntry(options: MutationCallbacks<string> = {}) {
  return useRegisterMutation<string, string>(
    async (id) => {
      await deleteInvoiceEntry(id);
      return id;
    },
    options
  );
}

/** Variables for linking an upload to a register line. */
export interface LinkDocumentVariables {
  entryId: string;
  documentId: string;
}

/** Back a register line with an already-uploaded document. */
export function useLinkInvoiceDocument(options: MutationCallbacks<InvoiceEntry> = {}) {
  return useRegisterMutation<LinkDocumentVariables, InvoiceEntry>(
    ({ entryId, documentId }) => linkInvoiceDocument(entryId, documentId),
    options
  );
}

/** Detach the document from a register line (the upload is kept). */
export function useUnlinkInvoiceDocument(options: MutationCallbacks<InvoiceEntry> = {}) {
  return useRegisterMutation<string, InvoiceEntry>(unlinkInvoiceDocument, options);
}
