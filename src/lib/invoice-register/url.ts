// lib/invoice-register/url.ts
//
// The Invoices page keeps its tab and register year in the query string
// (`/invoices?tab=documents&year=2025`) so a view can be bookmarked or shared.
// Defaults are left out to keep the URL clean.

export const INVOICE_TABS = ['register', 'documents'] as const;
export type InvoiceTab = (typeof INVOICE_TABS)[number];
export const DEFAULT_INVOICE_TAB: InvoiceTab = 'register';

export function isInvoiceTab(value: unknown): value is InvoiceTab {
  return typeof value === 'string' && (INVOICE_TABS as readonly string[]).includes(value);
}

/** A `?tab=` value, falling back to the register. */
export function parseTabParam(raw: string | null | undefined): InvoiceTab {
  return isInvoiceTab(raw) ? raw : DEFAULT_INVOICE_TAB;
}

/** First value of a Next.js `searchParams` entry. */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * The query string for a view, e.g. `"?tab=documents"`, or `""` when both are
 * defaults. Any unrelated params already in `current` are preserved.
 */
export function buildInvoicesQuery(
  current: string,
  view: { tab: InvoiceTab; year: number; currentYear: number }
): string {
  const params = new URLSearchParams(current);
  if (view.tab === DEFAULT_INVOICE_TAB) params.delete('tab');
  else params.set('tab', view.tab);
  if (view.year === view.currentYear) params.delete('year');
  else params.set('year', String(view.year));
  const query = params.toString();
  return query ? `?${query}` : '';
}
