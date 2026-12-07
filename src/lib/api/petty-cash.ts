// lib/api/petty-cash.ts
import { apiClient, axiosInstance } from './client';
import { API_ENDPOINTS } from './endpoints';
import { parseFilename } from './invoices';
import type {
  PettyCashBalance,
  PettyCashBalanceParams,
  PettyCashEntry,
  PettyCashEntryCreate,
  PettyCashEntryListParams,
  PettyCashEntryListResponse,
  PettyCashEntryUpdate,
  PettyCashReceiptFile,
} from '@/src/types/petty-cash';

/**
 * Build the query object for GET /petty-cash, omitting empty/undefined values so
 * we never send blank params (an empty `category=` would filter on the empty
 * string rather than mean "no filter").
 */
function buildListQuery(
  params: PettyCashEntryListParams
): Record<string, string | number> {
  const query: Record<string, string | number> = {};
  if (params.entry_type) query.entry_type = params.entry_type;
  if (params.category?.trim()) query.category = params.category.trim();
  // Ignored by the server for branch admins — they always get their own branch.
  if (params.branch_id) query.branch_id = params.branch_id;
  if (params.date_from) query.date_from = params.date_from;
  if (params.date_to) query.date_to = params.date_to;
  if (params.page) query.page = params.page;
  if (params.page_size) query.page_size = params.page_size;
  return query;
}

/** GET /petty-cash — paginated, filtered list (newest first). */
export async function listPettyCashEntries(
  params: PettyCashEntryListParams = {}
): Promise<PettyCashEntryListResponse> {
  return apiClient.get<PettyCashEntryListResponse>(API_ENDPOINTS.PETTY_CASH.ROOT, {
    params: buildListQuery(params),
  });
}

/**
 * GET /petty-cash/balance — one row per branch.
 *
 * A branch ADMIN always gets a single row (their own branch); ROOT_ADMIN gets
 * every branch that has entries, or one row when `branch_id` is set. Without a
 * date window the totals are the current float; with one they are the net
 * movement over that window.
 */
export async function getPettyCashBalance(
  params: PettyCashBalanceParams = {}
): Promise<PettyCashBalance[]> {
  const query: Record<string, string> = {};
  if (params.branch_id) query.branch_id = params.branch_id;
  if (params.date_from) query.date_from = params.date_from;
  if (params.date_to) query.date_to = params.date_to;

  return apiClient.get<PettyCashBalance[]>(API_ENDPOINTS.PETTY_CASH.BALANCE, {
    params: query,
  });
}

/** GET /petty-cash/{id} — a single entry. */
export async function getPettyCashEntry(id: string): Promise<PettyCashEntry> {
  return apiClient.get<PettyCashEntry>(API_ENDPOINTS.PETTY_CASH.DETAIL(id));
}

/**
 * POST /petty-cash — record a cash movement.
 *
 * `branch_id` is required for ROOT_ADMIN and must be absent for a branch ADMIN;
 * callers decide which, based on the current user's role.
 */
export async function createPettyCashEntry(
  data: PettyCashEntryCreate
): Promise<PettyCashEntry> {
  return apiClient.post<PettyCashEntry>(API_ENDPOINTS.PETTY_CASH.ROOT, data);
}

/**
 * PATCH /petty-cash/{id} — partial update, for correcting a posted entry.
 *
 * `data` must contain *only* the fields that changed: an omitted key keeps its
 * stored value while an explicit `null` clears it. Use `buildPettyCashEntryPatch`
 * to derive the body from the loaded entry instead of serializing a whole form.
 */
export async function updatePettyCashEntry(
  id: string,
  data: PettyCashEntryUpdate
): Promise<PettyCashEntry> {
  return apiClient.patch<PettyCashEntry>(API_ENDPOINTS.PETTY_CASH.DETAIL(id), data);
}

/** DELETE /petty-cash/{id} — hard delete, 204 No Content. */
export async function deletePettyCashEntry(id: string): Promise<void> {
  await apiClient.delete<void>(API_ENDPOINTS.PETTY_CASH.DETAIL(id));
}

/* ------------------------------ Receipts ---------------------------------- */

/**
 * PUT /petty-cash/{id}/receipt — attach a receipt (PDF or image), replacing any
 * existing one. Returns the entry with its `receipt_*` fields filled in.
 */
export async function uploadPettyCashReceipt(id: string, file: File): Promise<PettyCashEntry> {
  const form = new FormData();
  form.append('file', file);
  return apiClient.put<PettyCashEntry>(API_ENDPOINTS.PETTY_CASH.RECEIPT(id), form, {
    // Let the browser set multipart/form-data with its boundary.
    headers: { 'Content-Type': null },
  });
}

/** DELETE /petty-cash/{id}/receipt — remove the receipt; the entry is kept. */
export async function deletePettyCashReceipt(id: string): Promise<PettyCashEntry> {
  return apiClient.delete<PettyCashEntry>(API_ENDPOINTS.PETTY_CASH.RECEIPT(id));
}

/**
 * GET /petty-cash/{id}/receipt — the receipt bytes as a Blob plus its filename.
 * Fetched through the API client (not a plain link) so auth and token refresh
 * work the same as every other call.
 */
export async function fetchPettyCashReceipt(id: string): Promise<PettyCashReceiptFile> {
  const response = await axiosInstance.get<Blob>(API_ENDPOINTS.PETTY_CASH.RECEIPT(id), {
    responseType: 'blob',
  });
  const filename = parseFilename(
    response.headers['content-disposition'] as string | undefined,
    `receipt-${id}`
  );
  return { blob: response.data, filename };
}
