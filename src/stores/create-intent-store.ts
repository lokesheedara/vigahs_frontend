import { create } from 'zustand';

/** Records the console can start creating from anywhere (palette, quick create). */
export type CreateKind =
  | 'vehicle'
  | 'inventory'
  | 'petty-cash'
  | 'invoice'
  | 'employee'
  | 'branch'
  | 'admin';

export interface CreateIntent {
  kind: CreateKind;
  /** `Date.now()` when it was requested, so a stale request is never replayed. */
  at: number;
}

interface CreateIntentStore {
  pending: CreateIntent | null;
  request: (kind: CreateKind) => void;
  consume: () => void;
}

/**
 * A one-shot "open the create dialog" request. The palette or quick-create menu
 * sets it and navigates to the module; the module's manager consumes it (see
 * `useCreateIntent`) whether it was already mounted or mounts after the route
 * change.
 */
export const useCreateIntentStore = create<CreateIntentStore>()((set) => ({
  pending: null,
  request: (kind) => set({ pending: { kind, at: Date.now() } }),
  consume: () => set({ pending: null }),
}));
