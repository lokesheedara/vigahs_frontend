// hooks/use-branches.ts
import { useQuery } from '@tanstack/react-query';
import { listBranches } from '@/src/lib/api/branches';
import { queryKeys } from '@/src/lib/query-keys';
import type { Branch } from '@/src/types/branch';

/**
 * Fetch branches for the selectors/filters.
 *
 * @param enabled - gate the request (e.g. only fetch for ROOT_ADMIN, who is the
 * only role that needs a branch selector). Defaults to enabled.
 */
export function useBranches(enabled: boolean = true) {
  return useQuery<Branch[]>({
    queryKey: queryKeys.branches,
    queryFn: listBranches,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
