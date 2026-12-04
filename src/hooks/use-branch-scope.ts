// hooks/use-branch-scope.ts
import { useCallback } from 'react';

import { useAuth } from '@/src/hooks/use-auth';
import { isRootAdmin } from '@/src/lib/auth/roles';
import { useBranchScopeStore } from '@/src/stores/branch-scope-store';

export interface BranchScope {
  /** True for the tenant-wide ROOT_ADMIN. */
  isRoot: boolean;
  /**
   * The branch the console is showing:
   * - branch ADMIN: always their own branch;
   * - ROOT_ADMIN viewing as a branch: that branch;
   * - ROOT_ADMIN on the company-wide view: undefined (all branches).
   */
  branchId: string | undefined;
  /** A root admin is currently viewing the console as one branch. */
  isViewingAs: boolean;
  /** Root admin only: scope the whole console to one branch. */
  viewAs: (branchId: string) => void;
  /** Root admin only: return to the company-wide view. */
  exitViewAs: () => void;
}

/**
 * Single source of truth for "which branch is the console showing".
 *
 * Feature code should read `branchId` from here (for list filters, default
 * branch on create forms, dashboards) instead of checking roles itself; the
 * server still enforces branch admins' scope independently.
 */
export function useBranchScope(): BranchScope {
  const { user } = useAuth();
  const storedBranchId = useBranchScopeStore((s) => s.branchId);
  const ownerId = useBranchScopeStore((s) => s.ownerId);
  const setViewAs = useBranchScopeStore((s) => s.viewAs);
  const clear = useBranchScopeStore((s) => s.clear);

  const isRoot = isRootAdmin(user);
  const viewingBranchId =
    isRoot && user && ownerId === user.id ? storedBranchId ?? undefined : undefined;

  const viewAs = useCallback(
    (branchId: string) => {
      if (isRoot && user) setViewAs(user.id, branchId);
    },
    [isRoot, user, setViewAs],
  );

  return {
    isRoot,
    branchId: isRoot ? viewingBranchId : user?.branch_id ?? undefined,
    isViewingAs: viewingBranchId !== undefined,
    viewAs,
    exitViewAs: clear,
  };
}
