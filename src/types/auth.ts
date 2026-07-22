// types/auth.ts

/** User profile returned from /auth/me */
export interface User {
  id: string;
  email: string;
  display_name: string;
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
