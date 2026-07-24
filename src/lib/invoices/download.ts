// lib/invoices/download.ts
import type { InvoiceDownload } from '@/src/types/invoice';

/**
 * Trigger a browser "Save As" download for an already-fetched blob by creating
 * a temporary object URL and a synthetic <a download> click. The object URL is
 * revoked afterwards to avoid leaking memory.
 */
export function saveBlobToDisk({ blob, filename }: InvoiceDownload): void {
  if (typeof document === 'undefined') return;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  // Revoke on the next tick so the download has a chance to start.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
