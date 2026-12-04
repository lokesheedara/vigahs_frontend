import { describe, expect, it } from 'vitest';

import { buildInvoicesQuery, firstParam, parseTabParam } from '@/src/lib/invoice-register/url';

describe('invoices URL state', () => {
  it('parses the tab, defaulting to the register', () => {
    expect(parseTabParam('documents')).toBe('documents');
    expect(parseTabParam('nope')).toBe('register');
    expect(parseTabParam(undefined)).toBe('register');
    expect(firstParam(['documents', 'register'])).toBe('documents');
  });

  it('leaves defaults out of the query string', () => {
    expect(buildInvoicesQuery('', { tab: 'register', year: 2026, currentYear: 2026 })).toBe('');
    expect(buildInvoicesQuery('', { tab: 'documents', year: 2024, currentYear: 2026 })).toBe(
      '?tab=documents&year=2024',
    );
  });

  it('keeps unrelated params and clears stale ones', () => {
    expect(
      buildInvoicesQuery('?tab=documents&year=2024&ref=mail', {
        tab: 'register',
        year: 2026,
        currentYear: 2026,
      }),
    ).toBe('?ref=mail');
  });
});
