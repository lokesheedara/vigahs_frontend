// hooks/use-download-invoice.ts
import { useMutation } from '@tanstack/react-query';
import { downloadInvoice } from '@/src/lib/api/invoices';
import { saveBlobToDisk } from '@/src/lib/invoices/download';
import type { InvoiceDownload } from '@/src/types/invoice';

interface UseDownloadInvoiceOptions {
  onError?: (error: unknown, id: string) => void;
}

/**
 * Download an invoice's file and hand it to the browser as a "Save As".
 *
 * Exposes `pendingId` so a single hook instance can drive a per-row spinner in
 * a table (only the row currently downloading shows the loading state).
 */
export function useDownloadInvoice(options: UseDownloadInvoiceOptions = {}) {
  const mutation = useMutation<InvoiceDownload, unknown, string>({
    mutationFn: (id: string) => downloadInvoice(id),
    onSuccess: (result) => {
      saveBlobToDisk(result);
    },
    onError: (error, id) => {
      options.onError?.(error, id);
    },
  });

  return {
    download: mutation.mutate,
    isDownloading: mutation.isPending,
    /** id of the invoice currently downloading, or undefined. */
    pendingId: mutation.isPending ? mutation.variables : undefined,
  };
}
