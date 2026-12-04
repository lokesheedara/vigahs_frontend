// stores/branch-scope-store.ts
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Session storage key for the root admin's "view as branch" choice. */
export const BRANCH_SCOPE_STORAGE_KEY = 'vigahs-branch-scope';

interface BranchScopeState {
  /** Branch a root admin is viewing the console as; null = all branches. */
  branchId: string | null;
  /**
   * The user who chose it. A scope chosen by someone else (an earlier login
   * in the same tab) is ignored rather than leaking into their session.
   */
  ownerId: string | null;
}

interface BranchScopeActions {
  viewAs: (ownerId: string, branchId: string) => void;
  clear: () => void;
}

export type BranchScopeStore = BranchScopeState & BranchScopeActions;

const INITIAL_STATE: BranchScopeState = { branchId: null, ownerId: null };

/**
 * Root admin branch scope, kept per browser tab (sessionStorage) so two tabs
 * can view two different branches side by side.
 */
export const useBranchScopeStore = create<BranchScopeStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,
      viewAs: (ownerId, branchId) => set({ ownerId, branchId }),
      clear: () => set(INITIAL_STATE),
    }),
    {
      name: BRANCH_SCOPE_STORAGE_KEY,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ branchId, ownerId }) => ({ branchId, ownerId }),
    },
  ),
);
