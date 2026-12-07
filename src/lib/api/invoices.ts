// lib/api/invoices.ts
import { apiClient, axiosInstance } from './client';
import { API_ENDPOINTS } from './endpoints';
import type {
  Invoice,
  InvoiceDownload,
  InvoiceListParams,
  InvoiceListResponse,
  UploadInvoiceInput,
  UploadRegisterFields,
} from '@/src/types/invoice';

/**
 * Build the query object for GET /invoices/, omitting empty/undefined values so
 * we never send blank params.
 */
function buildListQuery(params: InvoiceListParams): Record<string, string | number> {
  const query: Record<string, string | number> = {};
  if (params.date_from) query.date_from = params.date_from;
  if (params.date_to) query.date_to = params.date_to;
  if (params.branch_id) query.branch_id = params.branch_id;
  if (params.page) query.page = params.page;
  if (params.page_size) query.page_size = params.page_size;
  if (params.unlinked) query.unlinked = 'true';
  return query;
}

/** GET /invoices/ — paginated, filtered list. */
export async function listInvoices(params: InvoiceListParams = {}): Promise<InvoiceListResponse> {
  return apiClient.get<InvoiceListResponse>(API_ENDPOINTS.INVOICES.ROOT, {
    params: buildListQuery(params),
  });
}

/** GET /invoices/{id} — single invoice metadata. */
export async function getInvoice(id: string): Promise<Invoice> {
  return apiClient.get<Invoice>(API_ENDPOINTS.INVOICES.DETAIL(id));
}

/** Add the optional invoice-register fields to an upload form. */
function appendRegisterFields(form: FormData, register: UploadRegisterFields): void {
  form.append('invoice_no', register.invoice_no);
  form.append('vessel_name', register.vessel_name);
  form.append('amount', register.amount);
  if (register.credit_note) form.append('credit_note', register.credit_note);
}

/**
 * POST /invoices/ — multipart upload. With `register` set, the server also adds
 * the linked invoice-register line in the same transaction.
 */
export async function uploadInvoice(input: UploadInvoiceInput): Promise<Invoice> {
  const form = new FormData();
  form.append('file', input.file);
  if (input.invoice_date) form.append('invoice_date', input.invoice_date);
  if (input.branch_id) form.append('branch_id', input.branch_id);
  if (input.description) form.append('description', input.description);
  if (input.register) appendRegisterFields(form, input.register);

  return apiClient.post<Invoice>(API_ENDPOINTS.INVOICES.ROOT, form, {
    // Setting Content-Type to null removes the client's default
    // `application/json` so the browser sets `multipart/form-data` WITH the
    // boundary itself. Do NOT hardcode a boundary-less multipart header.
    headers: { 'Content-Type': null },
  });
}

/** DELETE /invoices/{id} — 204 No Content. */
export async function deleteInvoice(id: string): Promise<void> {
  await apiClient.delete<void>(API_ENDPOINTS.INVOICES.DETAIL(id));
}

/**
 * Extract the filename from a `Content-Disposition` header, handling both the
 * plain `filename="..."` form and the RFC 5987 `filename*=UTF-8''...` form.
 */
export function parseFilename(contentDisposition: string | undefined, fallback: string): string {
  if (!contentDisposition) return fallback;

  // Prefer the RFC 5987 extended form if present.
  const extended = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(contentDisposition);
  if (extended?.[1]) {
    try {
      return decodeURIComponent(extended[1].trim().replace(/^"|"$/g, ''));
    } catch {
      /* fall through to the plain form */
    }
  }

  const plain = /filename="?([^";]+)"?/i.exec(contentDisposition);
  if (plain?.[1]) {
    return plain[1].trim();
  }

  return fallback;
}

/**
 * GET /invoices/{id}/download — raw file bytes as a Blob plus the server's
 * suggested filename. Uses the raw axios instance so response headers are
 * accessible; the response is fetched as a blob, never parsed as JSON.
 */
export async function downloadInvoice(id: string): Promise<InvoiceDownload> {
  const response = await axiosInstance.get<Blob>(API_ENDPOINTS.INVOICES.DOWNLOAD(id), {
    responseType: 'blob',
  });

  const filename = parseFilename(
    response.headers['content-disposition'] as string | undefined,
    `invoice-${id}`
  );

  return { blob: response.data, filename };
}
