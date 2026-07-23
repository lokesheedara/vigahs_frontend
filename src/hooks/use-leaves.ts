// hooks/use-leaves.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { leavesApi } from "@/src/lib/api/resources";
import { queryKeys } from "@/src/lib/api/query-keys";
import type { LeaveApplicationCreate, LeaveAllocationUpdate } from "@/src/types/domain";

/** Leave applications for an employee, optionally filtered by year. */
export function useLeaveApplications(employeeId: string | undefined, year?: number) {
  return useQuery({
    queryKey: queryKeys.leaves.list(employeeId ?? "", year),
    queryFn: () => leavesApi.list(employeeId as string, year),
    enabled: Boolean(employeeId),
  });
}

/** Leave balance (allocation / used / remaining) for an employee. */
export function useLeaveBalance(employeeId: string | undefined, year?: number) {
  return useQuery({
    queryKey: queryKeys.leaves.balance(employeeId ?? "", year),
    queryFn: () => leavesApi.balance(employeeId as string, year),
    enabled: Boolean(employeeId),
  });
}

export function useApplyLeave(employeeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: LeaveApplicationCreate) => leavesApi.apply(employeeId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.leaves.all });
    },
  });
}

export function useUpdateLeaveAllocation(employeeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ year, data }: { year: number; data: LeaveAllocationUpdate }) =>
      leavesApi.updateAllocation(employeeId, year, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.leaves.all });
    },
  });
}
