// lib/petty-cash/receipt.ts
//
// Client-side checks for a petty cash receipt, mirroring the API: a PDF or an
// image, at most 10 MB. The server decides the stored type from the extension,
// so the extension is what is checked here too.

import { formatFileSize } from '@/src/lib/invoices/format';

/** Mirrors the API's RECEIPT_MAX_SIZE_MB. */
export const MAX_RECEIPT_FILE_SIZE = 10 * 1024 * 1024;

export const ALLOWED_RECEIPT_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.heic',
  '.heif',
] as const;

/** `accept` for the file input; image types also let phones offer the camera. */
export const RECEIPT_FILE_ACCEPT = [
  ...ALLOWED_RECEIPT_EXTENSIONS,
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
].join(',');

/** Why a picked file can't be used as a receipt, or `null` when it can. */
export function validateReceiptFile(file: File): string | null {
  if (file.size === 0) return 'The selected file is empty.';
  if (file.size > MAX_RECEIPT_FILE_SIZE) {
    return `File is too large (${formatFileSize(file.size)}). Maximum size is 10 MB.`;
  }
  const name = file.name.toLowerCase();
  if (!ALLOWED_RECEIPT_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return 'Upload a PDF or a photo (.pdf, .jpg, .png, .webp, .heic).';
  }
  return null;
}

/** How a receipt can be shown in the browser. HEIC/HEIF mostly can't be. */
export function receiptPreviewKind(contentType: string | null): 'image' | 'pdf' | null {
  if (contentType === 'application/pdf') return 'pdf';
  if (contentType === 'image/jpeg' || contentType === 'image/png' || contentType === 'image/webp') {
    return 'image';
  }
  return null;
}
