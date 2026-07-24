// hooks/use-current-user.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/lib/api/client';
import { API_ENDPOINTS } from '@/src/lib/api/endpoints';
import { queryKeys } from '@/src/lib/api/query-keys';
import { useAuthStore } from '@/src/stores/auth-store';
import type { User } from '@/src/types/auth';

/**
 * Fetch the authenticated admin's profile from GET /auth/me.
 *
 * This is the source of truth for `role` and `branch_id` used to switch the
 * invoice UI between ROOT_ADMIN and branch ADMIN. The persisted auth-store user
 * seeds `initialData` so the UI can render immediately, then refreshes.
 */
export function useCurrentUser() {
  const storeUser = useAuthStore((state) => state.user);

  return useQuery<User>({
    queryKey: queryKeys.currentUser,
    queryFn: () => apiClient.get<User>(API_ENDPOINTS.AUTH.ME),
    initialData: storeUser ?? undefined,
    staleTime: 5 * 60 * 1000,
  });
}
