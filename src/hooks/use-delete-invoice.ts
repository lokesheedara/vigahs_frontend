// hooks/use-delete-invoice.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteInvoice } from '@/src/lib/api/invoices';
import { queryKeys } from '@/src/lib/api/query-keys';

interface UseDeleteInvoiceOptions {
  onSuccess?: (id: string) => void;
  onError?: (error: unknown, id: string) => void;
}

/**
 * Delete an invoice by id. On success, every invoice list is invalidated so the
 * removed record disappears (and totals/pages recompute).
 */
export function useDeleteInvoice(options: UseDeleteInvoiceOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id: string) => deleteInvoice(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
      // The register shows which upload backs each line, so refresh it too.
      queryClient.invalidateQueries({ queryKey: queryKeys.invoiceEntries.all });
      options.onSuccess?.(id);
    },
    onError: (error, id) => {
      options.onError?.(error, id);
    },
  });
}
