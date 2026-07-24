// types/invoice.ts

/** File kind as classified by the backend */
export type InvoiceFileType = 'PDF' | 'EXCEL';

/** A single invoice record (InvoiceOut). File bytes are never included here. */
export interface Invoice {
  id: string;
  branch_id: string;
  uploaded_by: string;
  filename: string;
  content_type: string;
  file_type: InvoiceFileType;
  /** size in bytes */
  file_size: number;
  /** YYYY-MM-DD */
  invoice_date: string;
  description: string | null;
  /** ISO 8601 timestamp */
  created_at: string;
}

/** Paginated list envelope returned by GET /invoices/ */
export interface InvoiceListResponse {
  items: Invoice[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

/** Query params accepted by GET /invoices/ */
export interface InvoiceListParams {
  /** YYYY-MM-DD, inclusive */
  date_from?: string;
  /** YYYY-MM-DD, inclusive */
  date_to?: string;
  /** root-only branch filter; ignored/forced for branch admins */
  branch_id?: string;
  page?: number;
  /** default 20, max 100 */
  page_size?: number;
}

/** Payload for uploading a new invoice (POST /invoices/) */
export interface UploadInvoiceInput {
  file: File;
  /** YYYY-MM-DD; defaults to today on the server when omitted */
  invoice_date?: string;
  /** required for ROOT_ADMIN; omit for branch admins */
  branch_id?: string;
  description?: string;
}

/** A blob + resolved filename ready to hand to the browser */
export interface InvoiceDownload {
  blob: Blob;
  filename: string;
}
