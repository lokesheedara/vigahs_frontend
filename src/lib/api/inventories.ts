// lib/api/inventories.ts
import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import type {
  InventoryItem,
  InventoryItemCreate,
  InventoryItemListParams,
  InventoryItemListResponse,
  InventoryItemUpdate,
  InventoryType,
  InventoryTypeCreate,
  InventoryTypeListParams,
} from '@/src/types/inventory';

/* -------------------------- Inventory types ------------------------------- */
/* Org-wide and shared by every branch. Create + list only — the API has no
   update or delete endpoint for types. */

/** GET /inventory-types — any authenticated user. */
export async function listInventoryTypes(
  params: InventoryTypeListParams = {}
): Promise<InventoryType[]> {
  return apiClient.get<InventoryType[]>(API_ENDPOINTS.INVENTORY_TYPES.ROOT, {
    params: params.active_only === undefined ? {} : { active_only: params.active_only },
  });
}

/** POST /inventory-types — ROOT_ADMIN or branch ADMIN. 409 when the name already exists. */
export async function createInventoryType(
  data: InventoryTypeCreate
): Promise<InventoryType> {
  return apiClient.post<InventoryType>(API_ENDPOINTS.INVENTORY_TYPES.ROOT, data);
}

/* --------------------------- Inventory items ------------------------------ */

/**
 * Build the query object for GET /inventories, omitting empty/undefined values
 * so we never send blank params.
 */
function buildListQuery(
  params: InventoryItemListParams
): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = {};
  if (params.inventory_type_id) query.inventory_type_id = params.inventory_type_id;
  // Ignored by the server for branch admins — they always get their own branch.
  if (params.branch_id) query.branch_id = params.branch_id;
  if (params.active_only !== undefined) query.active_only = params.active_only;
  if (params.page) query.page = params.page;
  if (params.page_size) query.page_size = params.page_size;
  return query;
}

/** GET /inventories — paginated, filtered list (newest first). */
export async function listInventoryItems(
  params: InventoryItemListParams = {}
): Promise<InventoryItemListResponse> {
  return apiClient.get<InventoryItemListResponse>(API_ENDPOINTS.INVENTORIES.ROOT, {
    params: buildListQuery(params),
  });
}

/** GET /inventories/{id} — a single inventory item. */
export async function getInventoryItem(id: string): Promise<InventoryItem> {
  return apiClient.get<InventoryItem>(API_ENDPOINTS.INVENTORIES.DETAIL(id));
}

/**
 * POST /inventories — register an inventory item.
 *
 * `branch_id` is required for ROOT_ADMIN and must be absent for a branch ADMIN;
 * callers decide which, based on the current user's role.
 */
export async function createInventoryItem(
  data: InventoryItemCreate
): Promise<InventoryItem> {
  return apiClient.post<InventoryItem>(API_ENDPOINTS.INVENTORIES.ROOT, data);
}

/**
 * PATCH /inventories/{id} — partial update.
 *
 * `data` must contain *only* the fields that changed: an omitted key keeps its
 * stored value while an explicit `null` clears it. Use `buildInventoryItemPatch`
 * to derive the body from the loaded item instead of serializing a whole form.
 */
export async function updateInventoryItem(
  id: string,
  data: InventoryItemUpdate
): Promise<InventoryItem> {
  return apiClient.patch<InventoryItem>(API_ENDPOINTS.INVENTORIES.DETAIL(id), data);
}

/** DELETE /inventories/{id} — hard delete, 204 No Content. */
export async function deleteInventoryItem(id: string): Promise<void> {
  await apiClient.delete<void>(API_ENDPOINTS.INVENTORIES.DETAIL(id));
}
