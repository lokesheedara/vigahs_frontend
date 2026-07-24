// hooks/use-branches.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { branchesApi } from "@/src/lib/api/resources";
import { queryKeys } from "@/src/lib/api/query-keys";
import type { BranchCreate, BranchUpdate } from "@/src/types/domain";

/** List all branches (ROOT_ADMIN only). */
export function useBranches(enabled = true) {
  return useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: branchesApi.list,
    enabled,
  });
}

/** Fetch a single branch by id. */
export function useBranch(branchId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.branches.detail(branchId ?? ""),
    queryFn: () => branchesApi.get(branchId as string),
    enabled: Boolean(branchId),
  });
}

export function useCreateBranch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BranchCreate) => branchesApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.branches.all });
    },
  });
}

export function useUpdateBranch(branchId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BranchUpdate) => branchesApi.update(branchId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.branches.all });
    },
  });
}
