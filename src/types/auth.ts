// types/auth.ts

/**
 * User roles as defined by the backend (`UserRole` in the OpenAPI schema).
 *
 * - `ROOT_ADMIN` — owner of the whole tenant; has no `branch_id` and can see
 *   and manage every branch, admin, and employee.
 * - `ADMIN` — scoped to a single branch (`branch_id`); can only manage
 *   employees and leave within that branch.
 */
export type UserRole = "ROOT_ADMIN" | "ADMIN";

export const UserRole = {
  ROOT_ADMIN: "ROOT_ADMIN",
  ADMIN: "ADMIN",
} as const satisfies Record<UserRole, UserRole>;

/**
 * Authenticated user profile.
 *
 * Mirrors the backend `UserOut` schema returned from `/auth/login` and
 * `/auth/me`. `branch_id` is `null` for `ROOT_ADMIN` users.
 */
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  branch_id: string | null;
  is_active: boolean;
}

/** Token pair from `/auth/login` and `/auth/refresh`. */
export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

/** Full `/auth/login` response — tokens plus the authenticated user. */
export interface LoginResponse extends TokenResponse {
  user: User;
}

/** Login request payload. */
export interface LoginCredentials {
  email: string;
  password: string;
}

/** Login form data including the remember-me preference. */
export interface LoginFormData extends LoginCredentials {
  rememberMe: boolean;
}

/** FastAPI error response structure. */
export interface APIError {
  detail: string | { msg: string; loc: (string | number)[]; type: string }[];
}

/** Stored auth data shape for persistence. */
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
