// types/auth.ts

/**
 * Admin roles.
 * - ROOT_ADMIN: branch_id is null, manages ALL branches.
 * - ADMIN: scoped to a single branch (branch_id is set).
 */
export type UserRole = 'ROOT_ADMIN' | 'ADMIN';

/** User profile returned from /auth/me */
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  /** null for ROOT_ADMIN, a branch uuid for ADMIN */
  branch_id: string | null;
  is_active: boolean;
}

/** Convenience helpers for role checks */
export function isRootAdmin(user: Pick<User, 'role'> | null | undefined): boolean {
  return user?.role === 'ROOT_ADMIN';
}

/** Token response from /auth/login and /auth/refresh */
export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

/** Login request payload */
export interface LoginCredentials {
  email: string;
  password: string;
}

/** Login form data including remember me */
export interface LoginFormData extends LoginCredentials {
  rememberMe: boolean;
}

/** API error response structure */
export interface APIError {
  detail: string | { msg: string; loc: string[] }[];
}

/** Stored auth data shape for persistence */
export interface PersistedAuthState {
  state: {
    accessToken: string | null;
    refreshToken: string | null;
    tokenType: string | null;
    user: User | null;
    rememberMe: boolean;
  };
  version: number;
}
