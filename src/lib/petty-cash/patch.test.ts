// patch.test.ts — PATCH diff semantics for petty cash entries.
import { describe, expect, it } from 'vitest';

import {
  buildPettyCashEntryCreate,
  buildPettyCashEntryPatch,
  emptyPettyCashEntryFormValues,
  isEmptyPatch,
  pettyCashEntryToFormValues,
} from './patch';
import { todayISO } from '@/src/lib/format';
import { CREDIT_ENTRY, DEBIT_ENTRY } from '@/src/test/fixtures/petty-cash';

describe('pettyCashEntryToFormValues', () => {
  it('copies every value verbatim, nulls becoming empty strings', () => {
    expect(pettyCashEntryToFormValues(DEBIT_ENTRY)).toEqual({
      entry_type: 'DEBIT',
      // Kept as the exact decimal string the API sent — never parsed to a float.
      amount: '1250.50',
      category: 'fuel',
      description: 'Diesel for the pickup',
      reference_no: 'VCH-1042',
      entry_date: '2026-08-04',
    });
  });

  it('maps unset fields to empty strings', () => {
    expect(pettyCashEntryToFormValues(CREDIT_ENTRY)).toEqual({
      entry_type: 'CREDIT',
      amount: '10000.00',
      category: '',
      description: '',
      reference_no: '',
      entry_date: '2026-08-01',
    });
  });
});

describe('buildPettyCashEntryPatch', () => {
  it('sends nothing when the form is untouched', () => {
    const patch = buildPettyCashEntryPatch(
      DEBIT_ENTRY,
      pettyCashEntryToFormValues(DEBIT_ENTRY),
    );

    expect(patch).toEqual({});
    expect(isEmptyPatch(patch)).toBe(true);
  });

  it('sends only the changed field and leaves every other value alone', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);
    const patch = buildPettyCashEntryPatch(DEBIT_ENTRY, {
      ...values,
      entry_date: '2026-08-05',
    });

    expect(patch).toEqual({ entry_date: '2026-08-05' });
    // Nothing else may appear — an omitted key is what preserves stored data.
    expect(Object.keys(patch)).toHaveLength(1);
  });

  it('keeps the amount a string so the exact decimal round-trips', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);
    const patch = buildPettyCashEntryPatch(DEBIT_ENTRY, { ...values, amount: '1250.55' });

    expect(patch).toEqual({ amount: '1250.55' });
    expect(typeof patch.amount).toBe('string');
  });

  it('treats a re-typed equal amount as unchanged', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);

    // "1250.5" and "1250.50" are the same money — no write needed.
    expect(buildPettyCashEntryPatch(DEBIT_ENTRY, { ...values, amount: '1250.5' })).toEqual(
      {},
    );
    expect(
      buildPettyCashEntryPatch(CREDIT_ENTRY, {
        ...pettyCashEntryToFormValues(CREDIT_ENTRY),
        amount: '10000',
      }),
    ).toEqual({});
  });

  it('sends a flipped direction, which moves the balance twice over', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);
    expect(
      buildPettyCashEntryPatch(DEBIT_ENTRY, { ...values, entry_type: 'CREDIT' }),
    ).toEqual({ entry_type: 'CREDIT' });
  });

  it('sends an explicit null for an optional field the user cleared', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);
    const patch = buildPettyCashEntryPatch(DEBIT_ENTRY, {
      ...values,
      category: '',
      reference_no: '',
    });

    expect(patch).toEqual({ category: null, reference_no: null });
  });

  it('never nulls out stored values just because other inputs were not touched', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);
    const patch = buildPettyCashEntryPatch(DEBIT_ENTRY, { ...values, category: 'tolls' });

    expect(patch).toEqual({ category: 'tolls' });
    for (const field of ['description', 'reference_no', 'amount', 'entry_date'] as const) {
      expect(patch).not.toHaveProperty(field);
    }
  });

  it('never sends null for the fields the API needs a value for', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);
    const patch = buildPettyCashEntryPatch(DEBIT_ENTRY, {
      ...values,
      amount: '',
      entry_date: '',
    });

    expect(patch).toEqual({});
  });

  it('does not re-null fields that are already unset', () => {
    const patch = buildPettyCashEntryPatch(CREDIT_ENTRY, {
      ...pettyCashEntryToFormValues(CREDIT_ENTRY),
      category: 'float top-up',
    });

    expect(patch).toEqual({ category: 'float top-up' });
  });

  it('normalizes a category, so whitespace alone is not a change', () => {
    const values = pettyCashEntryToFormValues(DEBIT_ENTRY);

    expect(buildPettyCashEntryPatch(DEBIT_ENTRY, { ...values, category: ' fuel ' })).toEqual(
      {},
    );
    expect(
      buildPettyCashEntryPatch(DEBIT_ENTRY, { ...values, category: '  diesel   fuel ' }),
    ).toEqual({ category: 'diesel fuel' });
  });

  it('never includes branch_id — an entry cannot move between branches', () => {
    const patch = buildPettyCashEntryPatch(DEBIT_ENTRY, {
      ...pettyCashEntryToFormValues(DEBIT_ENTRY),
      branch_id: 'branch-2',
    });

    expect(patch).not.toHaveProperty('branch_id');
    expect(patch).toEqual({});
  });
});

describe('emptyPettyCashEntryFormValues', () => {
  it('defaults to a debit dated today, matching the server default', () => {
    expect(emptyPettyCashEntryFormValues()).toEqual({
      entry_type: 'DEBIT',
      amount: '',
      branch_id: '',
      category: '',
      description: '',
      reference_no: '',
      entry_date: todayISO(),
    });
  });
});

describe('buildPettyCashEntryCreate', () => {
  const filled = {
    ...emptyPettyCashEntryFormValues(),
    entry_type: 'DEBIT' as const,
    amount: '  1250.50 ',
    branch_id: 'branch-1',
    category: '  fuel ',
    description: '  Diesel for the pickup ',
    reference_no: ' VCH-1042 ',
    entry_date: '2026-08-04',
  };

  it('includes branch_id for a root admin', () => {
    expect(buildPettyCashEntryCreate(filled, { includeBranchId: true })).toEqual({
      entry_type: 'DEBIT',
      amount: '1250.50',
      branch_id: 'branch-1',
      category: 'fuel',
      description: 'Diesel for the pickup',
      reference_no: 'VCH-1042',
      entry_date: '2026-08-04',
    });
  });

  it('omits branch_id entirely for a branch admin', () => {
    const body = buildPettyCashEntryCreate(filled, { includeBranchId: false });

    expect(body).not.toHaveProperty('branch_id');
    expect(body.amount).toBe('1250.50');
  });

  it('omits blank optional fields rather than sending null', () => {
    const body = buildPettyCashEntryCreate(
      {
        ...emptyPettyCashEntryFormValues(),
        entry_type: 'CREDIT',
        amount: '10000',
        entry_date: '2026-08-01',
      },
      { includeBranchId: false },
    );

    expect(body).toEqual({
      entry_type: 'CREDIT',
      amount: '10000',
      entry_date: '2026-08-01',
    });
  });

  it('sends the amount as the string typed, with no float in between', () => {
    const body = buildPettyCashEntryCreate(
      { ...filled, amount: '0.10' },
      { includeBranchId: false },
    );

    expect(body.amount).toBe('0.10');
    expect(typeof body.amount).toBe('string');
  });
});
