// types/inventory.ts

/**
 * An org-wide inventory type (e.g. "tools", "uniforms"), shared by every branch.
 *
 * The server lowercases and whitespace-collapses `name`, so `" ToOlS "` is
 * stored — and returned — as `"tools"`. Always render what the API returns.
 */
export interface InventoryType {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  /** ISO 8601 timestamp */
  created_at: string;
}

/** Payload for POST /inventory-types (ROOT_ADMIN only). */
export interface InventoryTypeCreate {
  /** 1–60 chars */
  name: string;
  /** max 255 chars */
  description?: string;
}

/** Query params accepted by GET /inventory-types. */
export interface InventoryTypeListParams {
  active_only?: boolean;
}

/**
 * A single inventory item (InventoryItemOut).
 *
 * NOTE: `emi_per_month` is a server-side Decimal and therefore serialized as a
 * JSON *string* (`"4500.50"`), not a number. Keep it a string end-to-end —
 * format it for display (see `formatEmiAmount`) instead of doing float math on
 * it, so the exact value round-trips back to the API untouched.
 *
 * `quantity` is the only always-present numeric field: it defaults to 1 on the
 * server and can never be null.
 */
export interface InventoryItem {
  id: string;
  branch_id: string;
  inventory_type_id: string;
  /** Branch-unique code for the item, e.g. "TOOL-014". */
  item_code: string;
  name: string;
  make: string | null;
  model: string | null;
  /** integer >= 0; never null. */
  quantity: number;
  /** Unit of measure, e.g. "pcs", "box". */
  unit: string | null;
  /** YYYY-MM-DD */
  purchase_date: string | null;
  /** Decimal-as-string, e.g. "4500.50" */
  emi_per_month: string | null;
  emis_remaining: number | null;
  /** YYYY-MM-DD */
  last_inspection_date: string | null;
  notes: string | null;
  is_active: boolean;
  /** ISO 8601 timestamp */
  created_at: string;
  /** ISO 8601 timestamp */
  updated_at: string;
}

/** Payload for POST /inventories. Optional fields are omitted when blank. */
export interface InventoryItemCreate {
  inventory_type_id: string;
  /** 1–32 chars */
  item_code: string;
  /** 1–120 chars */
  name: string;
  /** REQUIRED for ROOT_ADMIN, must be omitted for a branch ADMIN. */
  branch_id?: string;
  /** max 60 chars */
  make?: string;
  /** max 60 chars */
  model?: string;
  /** integer >= 0; the server defaults it to 1 when omitted. */
  quantity?: number;
  /** max 20 chars */
  unit?: string;
  /** YYYY-MM-DD */
  purchase_date?: string;
  /** Decimal-as-string, >= 0, max 2 decimal places */
  emi_per_month?: string;
  /** integer >= 0 */
  emis_remaining?: number;
  /** YYYY-MM-DD */
  last_inspection_date?: string;
  /** max 500 chars */
  notes?: string;
}

/**
 * Payload for PATCH /inventories/{id}.
 *
 * The server distinguishes **omitted** from **explicit null**: a key that is
 * absent keeps its stored value, while `null` *clears* the stored value. So
 * only ever send keys that actually changed — build the body with
 * `buildInventoryItemPatch` rather than serializing a whole form.
 *
 * `inventory_type_id`, `item_code`, `name`, `quantity` and `is_active` may never
 * be null (the API answers 422).
 */
export interface InventoryItemUpdate {
  inventory_type_id?: string;
  item_code?: string;
  name?: string;
  make?: string | null;
  model?: string | null;
  quantity?: number;
  unit?: string | null;
  purchase_date?: string | null;
  emi_per_month?: string | null;
  emis_remaining?: number | null;
  last_inspection_date?: string | null;
  notes?: string | null;
  is_active?: boolean;
}

/** Query params accepted by GET /inventories. */
export interface InventoryItemListParams {
  inventory_type_id?: string;
  /** root-only branch filter; ignored for branch admins. */
  branch_id?: string;
  active_only?: boolean;
  /** >= 1 */
  page?: number;
  /** 1–100, default 20 */
  page_size?: number;
}

/** Paginated list envelope returned by GET /inventories (newest first). */
export interface InventoryItemListResponse {
  items: InventoryItem[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}
