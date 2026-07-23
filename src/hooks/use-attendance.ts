// hooks/use-attendance.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { attendanceApi } from "@/src/lib/api/resources";
import { queryKeys } from "@/src/lib/api/query-keys";
import type { AttendanceQueryParams, AttendanceRecordCreate } from "@/src/types/domain";

/** Attendance records for an employee within an optional date range. */
export function useAttendance(
  employeeId: string | undefined,
  params: AttendanceQueryParams = {},
) {
  return useQuery({
    queryKey: queryKeys.attendance.list(employeeId ?? "", params.start_date, params.end_date),
    queryFn: () => attendanceApi.list(employeeId as string, params),
    enabled: Boolean(employeeId),
  });
}

export function useRecordAttendance(employeeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AttendanceRecordCreate) => attendanceApi.record(employeeId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.attendance.all });
    },
  });
}
