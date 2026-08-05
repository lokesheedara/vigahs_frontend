// patch.test.ts — PATCH diff semantics for inventory items.
import { describe, expect, it } from 'vitest';

import {
  buildInventoryItemCreate,
  buildInventoryItemPatch,
  emptyInventoryItemFormValues,
  inventoryItemToFormValues,
  isEmptyPatch,
} from './patch';
import { ITEM_FULL, ITEM_SPARSE } from '@/src/test/fixtures/inventories';

describe('inventoryItemToFormValues', () => {
  it('copies every value verbatim, nulls becoming empty strings', () => {
    expect(inventoryItemToFormValues(ITEM_FULL)).toEqual({
      inventory_type_id: 'type-tools',
      item_code: 'TOOL-014',
      name: 'Impact drill',
      make: 'Bosch',
      model: 'GSB 600',
      quantity: '6',
      unit: 'pcs',
      purchase_date: '2025-01-15',
      // Kept as the exact decimal string the API sent — never parsed to a float.
      emi_per_month: '4500.50',
      emis_remaining: '18',
      last_inspection_date: '2026-06-01',
      notes: 'Kept in the tool cage',
      is_active: true,
    });
  });

  it('maps unset fields to empty strings but keeps quantity a number', () => {
    expect(inventoryItemToFormValues(ITEM_SPARSE)).toMatchObject({
      make: '',
      model: '',
      unit: '',
      purchase_date: '',
      emi_per_month: '',
      emis_remaining: '',
      last_inspection_date: '',
      notes: '',
      quantity: '1',
      is_active: false,
    });
  });
});

describe('buildInventoryItemPatch', () => {
  it('sends nothing when the form is untouched', () => {
    const patch = buildInventoryItemPatch(ITEM_FULL, inventoryItemToFormValues(ITEM_FULL));
    expect(patch).toEqual({});
    expect(isEmptyPatch(patch)).toBe(true);
  });

  it('sends only the changed field and leaves every other value alone', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    const patch = buildInventoryItemPatch(ITEM_FULL, {
      ...values,
      last_inspection_date: '2026-08-04',
    });

    expect(patch).toEqual({ last_inspection_date: '2026-08-04' });
    // Nothing else may appear — an omitted key is what preserves stored data.
    expect(Object.keys(patch)).toHaveLength(1);
  });

  it('never nulls out stored values just because other inputs were not touched', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    const patch = buildInventoryItemPatch(ITEM_FULL, { ...values, quantity: '5' });

    expect(patch).toEqual({ quantity: 5 });
    for (const field of ['make', 'model', 'unit', 'purchase_date', 'emi_per_month', 'notes'] as const) {
      expect(patch).not.toHaveProperty(field);
    }
  });

  it('sends an explicit null for an optional field the user cleared', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    const patch = buildInventoryItemPatch(ITEM_FULL, { ...values, notes: '', unit: '' });

    expect(patch).toEqual({ notes: null, unit: null });
  });

  it('sends null for a cleared emis_remaining and a number when set', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    expect(buildInventoryItemPatch(ITEM_FULL, { ...values, emis_remaining: '' })).toEqual({
      emis_remaining: null,
    });
    expect(buildInventoryItemPatch(ITEM_FULL, { ...values, emis_remaining: '0' })).toEqual({
      emis_remaining: 0,
    });
  });

  it('sends a quantity of 0 but never nulls it', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    expect(buildInventoryItemPatch(ITEM_FULL, { ...values, quantity: '0' })).toEqual({
      quantity: 0,
    });
    // Blanking the input is not a way to clear a non-nullable field.
    expect(buildInventoryItemPatch(ITEM_FULL, { ...values, quantity: '' })).toEqual({});
  });

  it('keeps emi_per_month a string so the exact decimal round-trips', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    const patch = buildInventoryItemPatch(ITEM_FULL, { ...values, emi_per_month: '4500.55' });

    expect(patch).toEqual({ emi_per_month: '4500.55' });
    expect(typeof patch.emi_per_month).toBe('string');
  });

  it('sends a changed item code and name, trimmed', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    expect(
      buildInventoryItemPatch(ITEM_FULL, { ...values, item_code: '  TOOL-015  ' }),
    ).toEqual({ item_code: 'TOOL-015' });
    expect(buildInventoryItemPatch(ITEM_FULL, { ...values, name: 'Hammer drill' })).toEqual({
      name: 'Hammer drill',
    });
    // Surrounding whitespace alone is not a change.
    expect(
      buildInventoryItemPatch(ITEM_FULL, { ...values, item_code: ' TOOL-014 ' }),
    ).toEqual({});
  });

  it('never sends null for the fields the API rejects as null', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    const patch = buildInventoryItemPatch(ITEM_FULL, {
      ...values,
      inventory_type_id: '',
      item_code: '',
      name: '',
      quantity: '',
    });

    expect(patch).toEqual({});
  });

  it('sends is_active only when it was toggled', () => {
    const values = inventoryItemToFormValues(ITEM_FULL);
    expect(buildInventoryItemPatch(ITEM_FULL, { ...values, is_active: true })).toEqual({});
    expect(buildInventoryItemPatch(ITEM_FULL, { ...values, is_active: false })).toEqual({
      is_active: false,
    });
  });

  it('does not re-null fields that are already unset', () => {
    const patch = buildInventoryItemPatch(ITEM_SPARSE, {
      ...inventoryItemToFormValues(ITEM_SPARSE),
      make: 'Duckback',
    });

    expect(patch).toEqual({ make: 'Duckback' });
  });

  it('sends a changed inventory type', () => {
    const patch = buildInventoryItemPatch(ITEM_FULL, {
      ...inventoryItemToFormValues(ITEM_FULL),
      inventory_type_id: 'type-uniforms',
    });

    expect(patch).toEqual({ inventory_type_id: 'type-uniforms' });
  });
});

describe('buildInventoryItemCreate', () => {
  const filled = {
    ...emptyInventoryItemFormValues(),
    inventory_type_id: 'type-tools',
    item_code: '  TOOL-014 ',
    name: '  Impact drill ',
    branch_id: 'branch-1',
    make: 'Bosch',
    quantity: '6',
    unit: 'pcs',
    emi_per_month: '4500.50',
    emis_remaining: '18',
  };

  it('includes branch_id for a root admin', () => {
    expect(buildInventoryItemCreate(filled, { includeBranchId: true })).toEqual({
      inventory_type_id: 'type-tools',
      item_code: 'TOOL-014',
      name: 'Impact drill',
      branch_id: 'branch-1',
      make: 'Bosch',
      quantity: 6,
      unit: 'pcs',
      emi_per_month: '4500.50',
      emis_remaining: 18,
    });
  });

  it('omits branch_id entirely for a branch admin', () => {
    const body = buildInventoryItemCreate(filled, { includeBranchId: false });

    expect(body).not.toHaveProperty('branch_id');
    expect(body.item_code).toBe('TOOL-014');
  });

  it('omits blank optional fields rather than sending null', () => {
    const body = buildInventoryItemCreate(
      {
        ...emptyInventoryItemFormValues(),
        inventory_type_id: 'type-tools',
        item_code: 'TOOL-014',
        name: 'Impact drill',
      },
      { includeBranchId: false },
    );

    // `quantity` defaults to "1" in the blank form, so it travels as 1.
    expect(body).toEqual({
      inventory_type_id: 'type-tools',
      item_code: 'TOOL-014',
      name: 'Impact drill',
      quantity: 1,
    });
  });

  it('lets the server apply its own default when quantity is blanked', () => {
    const body = buildInventoryItemCreate(
      { ...filled, quantity: '' },
      { includeBranchId: false },
    );

    expect(body).not.toHaveProperty('quantity');
  });

  it('sends a quantity of 0 rather than dropping it', () => {
    const body = buildInventoryItemCreate(
      { ...filled, quantity: '0' },
      { includeBranchId: false },
    );

    expect(body.quantity).toBe(0);
  });

  it('sends emis_remaining of 0 rather than dropping it', () => {
    const body = buildInventoryItemCreate(
      { ...filled, emis_remaining: '0' },
      { includeBranchId: false },
    );

    expect(body.emis_remaining).toBe(0);
  });
});
