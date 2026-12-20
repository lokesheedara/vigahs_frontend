import { describe, expect, it } from 'vitest';

import {
  buildInvoiceEntryCreate,
  buildInvoiceEntryPatch,
  buildUploadRegisterFields,
  emptyInvoiceEntryFormValues,
  hasErrors,
  invoiceEntryToFormValues,
  isEmptyPatch,
  settlementPreview,
  validateInvoiceEntryForm,
  validateRegisterFields,
  type InvoiceEntryFormValues,
} from '@/src/lib/invoice-register/form';
import { LINKED_ENTRY } from '@/src/test/fixtures/invoice-entries';

const VALID: InvoiceEntryFormValues = {
  ...emptyInvoiceEntryFormValues('2026-05-01'),
  invoice_no: ' VT-9 ',
  vessel_name: 'MV Gale',
  amount: '1000',
  credit_note: '',
};

describe('register form validation', () => {
  it('accepts a complete entry with no credit note', () => {
    expect(validateInvoiceEntryForm(VALID, { requireBranch: false })).toEqual({});
  });

  it('flags missing and malformed fields the way the API would', () => {
    const errors = validateRegisterFields({
      invoice_no: ' ',
      vessel_name: '',
      amount: '0',
      credit_note: '1.234',
    });
    expect(errors.invoice_no).toMatch(/required/);
    expect(errors.vessel_name).toMatch(/required/);
    expect(errors.amount).toMatch(/more than zero/);
    expect(errors.credit_note).toMatch(/2 decimal places/);
  });

  it('rejects a credit note larger than the amount', () => {
    const errors = validateRegisterFields({ ...VALID, credit_note: '1000.01' });
    expect(errors.credit_note).toBe('Credit note cannot exceed the invoice amount');
    expect(hasErrors(validateRegisterFields({ ...VALID, credit_note: '1000' }))).toBe(false);
  });

  it('requires a branch and a date only where they apply', () => {
    const errors = validateInvoiceEntryForm(
      { ...VALID, invoice_date: '' },
      { requireBranch: true },
    );
    expect(errors.branch_id).toBe('Select a branch');
    expect(errors.invoice_date).toMatch(/required/);
  });
});

describe('after settlement preview', () => {
  it('is amount less credit note, exactly', () => {
    expect(settlementPreview('12500.50', '500.25')).toBe('12000.25');
    expect(settlementPreview('100', '')).toBe('100.00');
  });

  it('waits for a valid amount', () => {
    expect(settlementPreview('', '5')).toBeNull();
    expect(settlementPreview('10', 'x')).toBeNull();
  });
});

describe('request bodies', () => {
  it('trims fields and omits blank optional ones on create', () => {
    expect(buildInvoiceEntryCreate(VALID)).toEqual({
      invoice_no: 'VT-9',
      vessel_name: 'MV Gale',
      amount: '1000',
      invoice_date: '2026-05-01',
    });
    expect(buildInvoiceEntryCreate({ ...VALID, credit_note: '5', remarks: ' r ' }, 'branch-2'))
      .toMatchObject({ credit_note: '5', remarks: 'r', branch_id: 'branch-2' });
  });

  it('sends the upload register fields without a blank credit note', () => {
    expect(buildUploadRegisterFields(VALID)).toEqual({
      invoice_no: 'VT-9',
      vessel_name: 'MV Gale',
      amount: '1000',
    });
  });

  it('patches only what changed, comparing money numerically', () => {
    const untouched = invoiceEntryToFormValues(LINKED_ENTRY);
    expect(isEmptyPatch(buildInvoiceEntryPatch(LINKED_ENTRY, untouched))).toBe(true);
    expect(
      isEmptyPatch(buildInvoiceEntryPatch(LINKED_ENTRY, { ...untouched, amount: '12500.5' })),
    ).toBe(true);

    expect(
      buildInvoiceEntryPatch(LINKED_ENTRY, {
        ...untouched,
        credit_note: '',
        vessel_name: 'MV Ocean Pride II',
        remarks: '',
      }),
    ).toEqual({ credit_note: '0', vessel_name: 'MV Ocean Pride II', remarks: null });
  });
});

describe('Validus factoring fields', () => {
  it('sends only the filled-in Validus fields on create', () => {
    const body = buildInvoiceEntryCreate({
      ...VALID,
      validus_first_payment: '800',
      validus_payment_date: '2026-05-10',
      validus_disbursal_fee: ' 12.50 ',
    });
    expect(body).toMatchObject({
      validus_first_payment: '800',
      validus_payment_date: '2026-05-10',
      validus_disbursal_fee: '12.50',
    });
    expect(body).not.toHaveProperty('validus_repaid_amount');
    expect(body).not.toHaveProperty('final_amount_received');
  });

  it('rejects a malformed Validus amount', () => {
    const errors = validateInvoiceEntryForm(
      { ...VALID, final_amount_received: '10.999' },
      { requireBranch: false },
    );
    expect(errors.final_amount_received).toMatch(/2 decimal places/);
  });

  it('patches changed Validus fields and clears emptied ones', () => {
    const stored = {
      ...LINKED_ENTRY,
      validus_first_payment: '10000.00',
      validus_payment_date: '2026-03-10',
    };
    const values = invoiceEntryToFormValues(stored);
    expect(buildInvoiceEntryPatch(stored, values)).toEqual({});
    expect(
      buildInvoiceEntryPatch(stored, {
        ...values,
        validus_first_payment: '10000',
        validus_payment_date: '',
        final_amount_received: '9800.50',
      }),
    ).toEqual({ validus_payment_date: null, final_amount_received: '9800.50' });
  });
});
