import { useBranchScope, type BranchScope } from '@/src/hooks/use-branch-scope';

export interface BranchControls {
  /**
   * Branch to send on list queries that follow the console scope: the viewed
   * branch for a root admin viewing as one, otherwise undefined (all branches
   * for root; a branch admin's own branch is forced by the server).
   */
  queryBranchId: string | undefined;
  /** Root admin viewing as a branch: lists and create forms are pinned to it. */
  lockedBranchId: string | undefined;
  /** Root admin on the company view: offer the branch filter and selectors. */
  showBranchControls: boolean;
}

/** Pure mapping from the console scope to what branch controls a page shows. */
export function deriveBranchControls(
  scope: Pick<BranchScope, 'isRoot' | 'isViewingAs' | 'branchId'>,
): BranchControls {
  const lockedBranchId = scope.isRoot && scope.isViewingAs ? scope.branchId : undefined;
  return {
    queryBranchId: lockedBranchId,
    lockedBranchId,
    showBranchControls: scope.isRoot && !scope.isViewingAs,
  };
}

/**
 * The branch a list should request, given the page's own branch filter: the
 * locked branch wins, the filter applies only where it is offered.
 */
export function resolveListBranchId(
  controls: BranchControls,
  filterBranchId: string | undefined,
): string | undefined {
  if (controls.lockedBranchId) return controls.lockedBranchId;
  return controls.showBranchControls ? filterBranchId : undefined;
}

/** `useBranchScope()` plus the branch controls a list/create page should show. */
export function useBranchControls(): BranchControls & { scope: BranchScope } {
  const scope = useBranchScope();
  return { scope, ...deriveBranchControls(scope) };
}
