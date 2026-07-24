// hooks/use-invoices.ts
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listInvoices } from '@/src/lib/api/invoices';
import { queryKeys } from '@/src/lib/api/query-keys';
import type { InvoiceListParams, InvoiceListResponse } from '@/src/types/invoice';

/**
 * Fetch a paginated, filtered page of invoices.
 *
 * `keepPreviousData` keeps the current page visible while the next page or a
 * changed filter loads, avoiding a jarring flash back to a loading state.
 */
export function useInvoices(params: InvoiceListParams) {
  return useQuery<InvoiceListResponse>({
    queryKey: queryKeys.invoices.list(params),
    queryFn: () => listInvoices(params),
    placeholderData: keepPreviousData,
  });
}
