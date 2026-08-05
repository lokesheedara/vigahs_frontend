// test/fixtures/inventories.ts
import type { InventoryItem, InventoryType } from '@/src/types/inventory';

export const TOOLS_TYPE: InventoryType = {
  id: 'type-tools',
  name: 'tools',
  description: 'Hand and power tools',
  is_active: true,
  created_at: '2026-01-02T10:00:00+05:30',
};

export const UNIFORMS_TYPE: InventoryType = {
  id: 'type-uniforms',
  name: 'uniforms',
  description: null,
  is_active: true,
  created_at: '2026-01-03T10:00:00+05:30',
};

export const RETIRED_INVENTORY_TYPE: InventoryType = {
  id: 'type-pagers',
  name: 'pagers',
  description: 'No longer used',
  is_active: false,
  created_at: '2026-01-04T10:00:00+05:30',
};

/**
 * A fully populated inventory item. Every nullable field carries a value so a
 * patch test can prove that untouched fields are left out of the body instead of
 * being nulled — `emi_per_month` is a decimal *string*, exactly as the API sends
 * it.
 */
export const ITEM_FULL: InventoryItem = {
  id: 'item-1',
  branch_id: 'branch-1',
  inventory_type_id: TOOLS_TYPE.id,
  item_code: 'TOOL-014',
  name: 'Impact drill',
  make: 'Bosch',
  model: 'GSB 600',
  quantity: 6,
  unit: 'pcs',
  purchase_date: '2025-01-15',
  emi_per_month: '4500.50',
  emis_remaining: 18,
  last_inspection_date: '2026-06-01',
  notes: 'Kept in the tool cage',
  is_active: true,
  created_at: '2026-08-04T22:01:10.367997+05:30',
  updated_at: '2026-08-04T22:01:10.367997+05:30',
};

/** An item with every optional field left unset. */
export const ITEM_SPARSE: InventoryItem = {
  id: 'item-2',
  branch_id: 'branch-2',
  inventory_type_id: UNIFORMS_TYPE.id,
  item_code: 'UNI-002',
  name: 'Rain jacket',
  make: null,
  model: null,
  quantity: 1,
  unit: null,
  purchase_date: null,
  emi_per_month: null,
  emis_remaining: null,
  last_inspection_date: null,
  notes: null,
  is_active: false,
  created_at: '2026-08-03T09:15:00+05:30',
  updated_at: '2026-08-03T09:15:00+05:30',
};
