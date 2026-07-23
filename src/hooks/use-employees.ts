// hooks/use-employees.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { employeesApi } from "@/src/lib/api/resources";
import { queryKeys } from "@/src/lib/api/query-keys";
import type { EmployeeCreate, EmployeeListParams } from "@/src/types/domain";

/**
 * List employees. The backend automatically scopes results by role:
 * ADMINs only ever see their own branch, while ROOT_ADMIN sees everything
 * (optionally narrowed by `branch_id`).
 */
export function useEmployees(params: EmployeeListParams = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.employees.list(params.branch_id, params.active_only),
    queryFn: () => employeesApi.list(params),
    enabled,
  });
}

export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: EmployeeCreate) => employeesApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.employees.all }),
  });
}
