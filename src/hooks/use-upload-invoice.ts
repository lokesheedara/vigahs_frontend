// hooks/use-upload-invoice.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadInvoice } from '@/src/lib/api/invoices';
import { queryKeys } from '@/src/lib/api/query-keys';
import type { Invoice, UploadInvoiceInput } from '@/src/types/invoice';

interface UseUploadInvoiceOptions {
  onSuccess?: (invoice: Invoice) => void;
  onError?: (error: unknown) => void;
}

/**
 * Upload a new invoice (multipart). On success, every invoice list is
 * invalidated so the new record appears.
 */
export function useUploadInvoice(options: UseUploadInvoiceOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<Invoice, unknown, UploadInvoiceInput>({
    mutationFn: uploadInvoice,
    onSuccess: (invoice) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all });
      // The register shows which upload backs each line, so refresh it too.
      queryClient.invalidateQueries({ queryKey: queryKeys.invoiceEntries.all });
      options.onSuccess?.(invoice);
    },
    onError: (error) => {
      options.onError?.(error);
    },
  });
}
