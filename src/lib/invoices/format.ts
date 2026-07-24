// lib/invoices/format.ts

/** Maximum upload size accepted by the backend: 10 MB. */
export const MAX_INVOICE_FILE_SIZE = 10 * 1024 * 1024;

/** Extensions the backend accepts. */
export const ALLOWED_INVOICE_EXTENSIONS = ['.pdf', '.xls', '.xlsx'] as const;

/** MIME types the backend accepts (used as a best-effort client hint). */
const ALLOWED_INVOICE_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

/** `accept` attribute value for the file <input>. */
export const INVOICE_FILE_ACCEPT = '.pdf,.xls,.xlsx';

/**
 * Human-readable file size, e.g. 20480 -> "20 KB", 1572864 -> "1.5 MB".
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  // No decimals for bytes; up to one decimal for larger units.
  const rounded = exponent === 0 ? value : Math.round(value * 10) / 10;
  return `${rounded} ${units[exponent]}`;
}

/**
 * Format a `YYYY-MM-DD` invoice date as e.g. "Jan 15, 2026".
 * Parsed as a local calendar date (no timezone shift).
 */
export function formatInvoiceDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!match) return dateStr;
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format an ISO timestamp (e.g. created_at) as a short date + time.
 */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Client-side validation mirroring the server's rules (type + size).
 * Returns an error message, or null when the file looks acceptable.
 * The server still validates and may return a 422, which callers must handle.
 */
export function validateInvoiceFile(file: File): string | null {
  if (file.size === 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_INVOICE_FILE_SIZE) {
    return `File is too large (${formatFileSize(file.size)}). Maximum size is 10 MB.`;
  }

  const name = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_INVOICE_EXTENSIONS.some((ext) => name.endsWith(ext));
  const hasAllowedMime = file.type ? ALLOWED_INVOICE_MIME_TYPES.has(file.type) : false;

  if (!hasAllowedExtension && !hasAllowedMime) {
    return 'Unsupported file type. Please upload a PDF or Excel file (.pdf, .xls, .xlsx).';
  }

  return null;
}

/**
 * Today's date as `YYYY-MM-DD` in the user's local timezone. Handy as the
 * default value for the invoice-date picker.
 */
export function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
