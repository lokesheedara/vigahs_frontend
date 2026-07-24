// lib/query-keys.ts
import type { InvoiceListParams } from '@/src/types/invoice';

/**
 * Centralized React Query keys so queries and invalidations stay in sync.
 */
export const queryKeys = {
  currentUser: ['auth', 'me'] as const,
  branches: ['branches'] as const,
  invoices: {
    /** Root key — invalidate this to refetch every invoice list variant. */
    all: ['invoices'] as const,
    list: (params: InvoiceListParams) => ['invoices', 'list', params] as const,
    detail: (id: string) => ['invoices', 'detail', id] as const,
  },
} as const;
