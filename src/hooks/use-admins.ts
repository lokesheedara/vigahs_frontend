// hooks/use-admins.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminsApi } from "@/src/lib/api/resources";
import { queryKeys } from "@/src/lib/api/query-keys";
import type { AdminCreate, AdminUpdate, PasswordReset } from "@/src/types/domain";

/** List all branch admins (ROOT_ADMIN only). */
export function useAdmins(enabled = true) {
  return useQuery({
    queryKey: queryKeys.admins.list(),
    queryFn: adminsApi.list,
    enabled,
  });
}

export function useCreateAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AdminCreate) => adminsApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admins.all }),
  });
}

export function useUpdateAdmin(adminId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AdminUpdate) => adminsApi.update(adminId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admins.all }),
  });
}

export function useResetAdminPassword(adminId: string) {
  return useMutation({
    mutationFn: (data: PasswordReset) => adminsApi.resetPassword(adminId, data),
  });
}
