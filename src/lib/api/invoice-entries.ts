// lib/api/invoice-entries.ts
import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import type {
  InvoiceEntry,
  InvoiceEntryCreate,
  InvoiceEntryUpdate,
  InvoiceMonthlyParams,
  InvoiceMonthTotals,
  InvoiceRegister,
  InvoiceRegisterParams,
} from '@/src/types/invoice-entry';

/** Year + optional branch, omitting blanks so no empty params are sent. */
function buildScopeQuery(params: InvoiceMonthlyParams): Record<string, string | number> {
  const query: Record<string, string | number> = { year: params.year };
  if (params.branch_id) query.branch_id = params.branch_id;
  return query;
}

/** GET /invoice-entries — one year of the register with its totals row. */
export async function getInvoiceRegister(params: InvoiceRegisterParams): Promise<InvoiceRegister> {
  const query = buildScopeQuery(params);
  const search = params.search?.trim();
  if (search) query.search = search;
  return apiClient.get<InvoiceRegister>(API_ENDPOINTS.INVOICE_ENTRIES.ROOT, { params: query });
}

/** GET /invoice-entries/monthly — twelve rows, January first. */
export async function getInvoiceMonthlyTotals(
  params: InvoiceMonthlyParams
): Promise<InvoiceMonthTotals[]> {
  return apiClient.get<InvoiceMonthTotals[]>(API_ENDPOINTS.INVOICE_ENTRIES.MONTHLY, {
    params: buildScopeQuery(params),
  });
}

/** POST /invoice-entries — add a register line. */
export async function createInvoiceEntry(data: InvoiceEntryCreate): Promise<InvoiceEntry> {
  return apiClient.post<InvoiceEntry>(API_ENDPOINTS.INVOICE_ENTRIES.ROOT, data);
}

/** PATCH /invoice-entries/{id} — send only the fields that changed. */
export async function updateInvoiceEntry(
  id: string,
  data: InvoiceEntryUpdate
): Promise<InvoiceEntry> {
  return apiClient.patch<InvoiceEntry>(API_ENDPOINTS.INVOICE_ENTRIES.DETAIL(id), data);
}

/** DELETE /invoice-entries/{id} — 204. A linked upload is kept, only unlinked. */
export async function deleteInvoiceEntry(id: string): Promise<void> {
  await apiClient.delete<void>(API_ENDPOINTS.INVOICE_ENTRIES.DETAIL(id));
}

/** PUT /invoice-entries/{id}/document — back a line with an uploaded document. */
export async function linkInvoiceDocument(id: string, documentId: string): Promise<InvoiceEntry> {
  return apiClient.put<InvoiceEntry>(API_ENDPOINTS.INVOICE_ENTRIES.DOCUMENT(id), {
    document_id: documentId,
  });
}

/** DELETE /invoice-entries/{id}/document — detach the document (it is kept). */
export async function unlinkInvoiceDocument(id: string): Promise<InvoiceEntry> {
  return apiClient.delete<InvoiceEntry>(API_ENDPOINTS.INVOICE_ENTRIES.DOCUMENT(id));
}
