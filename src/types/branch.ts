// types/branch.ts

/** A branch, used to populate the branch selector/filter */
export interface Branch {
  id: string;
  name: string;
  address: string;
  is_active: boolean;
  /** ISO 8601 timestamp */
  created_at: string;
}
