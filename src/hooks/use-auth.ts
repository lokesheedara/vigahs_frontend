// hooks/use-auth.ts
import { useState, useCallback } from 'react';
import axios from 'axios';
import { useAuthStore, selectIsAuthenticated } from '@/src/stores/auth-store';
import { useBranchScopeStore } from '@/src/stores/branch-scope-store';
import { API_BASE_URL } from '@/src/lib/api/base-url';
import { API_ENDPOINTS } from '@/src/lib/api/endpoints';
import type { User, TokenResponse } from '@/src/types/auth';

/** Logout timeout in milliseconds (10 seconds) */
const LOGOUT_TIMEOUT_MS = 10000;


/**
 * Return type for the useAuth hook
 * 
 * Validates: Requirements 4.1-4.9, 8.1-8.6
 */
export interface UseAuthReturn {
  /** Whether the user is authenticated (has valid access token) */
  isAuthenticated: boolean;
  /** Whether auth state is still loading/hydrating from storage */
  isLoading: boolean;
  /** Whether a logout request is currently in progress */
  isLoggingOut: boolean;
  /** Current authenticated user or null */
  user: User | null;
  /** Current access token or null */
  accessToken: string | null;
  /** Login action - stores tokens and user in auth store */
  login: (tokens: TokenResponse, user: User) => void;
  /** Logout action - clears auth state and redirects to login */
  logout: () => Promise<void>;
  /** Clear auth state without API call */
  clearAuth: () => void;
}

/**
 * Custom hook that wraps the auth store to provide a simpler interface
 * for authentication operations.
 * 
 * Responsibilities:
 * - Expose auth state from Zustand store
 * - Provide login/logout actions
 * - Handle hydration state (isLoading = !isHydrated)
 * 
 * Validates: Requirements 4.1-4.9, 8.1-8.6
 * - Requirement 4.1: Access persisted tokens
 * - Requirement 4.4: isAuthenticated computed property
 * - Requirement 4.5: Methods to set tokens, set user, clear auth
 * - Requirement 4.9: Expose user object
 * - Requirement 8.1: POST to /auth/logout with 10 second timeout
 * - Requirement 8.2: Display loading indicator during logout (isLoggingOut state)
 * - Requirement 8.3: Clear tokens and user data on logout success
 * - Requirement 8.4: Redirect to login after logout success
 * - Requirement 8.5: Clear local auth state even if API fails
 * - Requirement 8.6: Redirect to login even if API fails
 * 
 * @returns UseAuthReturn object with auth state and actions
 * 
 * @example
 * ```tsx
 * const { isAuthenticated, isLoading, isLoggingOut, user, login, logout } = useAuth();
 * 
 * if (isLoading) return <LoadingSkeleton />;
 * if (!isAuthenticated) return <LoginForm />;
 * 
 * return <Dashboard user={user} onLogout={logout} isLoggingOut={isLoggingOut} />;
 * ```
 */
export function useAuth(): UseAuthReturn {
  // Use selector for isAuthenticated to avoid getter issues during SSR/hydration
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);
  const storeClearAuth = useAuthStore((state) => state.clearAuth);

  // Track logout loading state
  // Validates: Requirement 8.2 - Display loading indicator during logout
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  /**
   * Login action - stores tokens and user in auth store
   * 
   * Validates: Requirement 4.5 - Methods to set tokens, set user
   * 
   * @param tokens - Token response from login API
   * @param user - User profile from /auth/me
   */
  const login = useCallback((tokens: TokenResponse, user: User): void => {
    setTokens(tokens);
    setUser(user);
  }, [setTokens, setUser]);

  /**
   * Logout action - sends logout request, clears auth state, and redirects to login
   * 
   * Uses axios directly (not apiClient) to avoid interceptor loops during logout.
   * 
   * Validates: Requirements 8.1-8.6
   * - Requirement 8.1: POST to /auth/logout with 10 second timeout
   * - Requirement 8.2: Display loading indicator during request
   * - Requirement 8.3: Clear all tokens and user data from memory and storage on success
   * - Requirement 8.4: Redirect to login page on success
   * - Requirement 8.5: Clear local auth state even if API fails or times out
   * - Requirement 8.6: Redirect to login page even if API fails or times out
   */
  const logout = useCallback(async (): Promise<void> => {
    // Set loading state for UI feedback
    setIsLoggingOut(true);

    try {
      // Send POST to /auth/logout with 10 second timeout
      // Using axios directly to avoid interceptor loops
      // Validates: Requirement 8.1
      await axios.post(
        `${API_BASE_URL}${API_ENDPOINTS.AUTH.LOGOUT}`,
        {},
        {
          timeout: LOGOUT_TIMEOUT_MS,
          headers: {
            'Content-Type': 'application/json',
            // Include auth header if we have a token
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
        }
      );
    } catch {
      // Validates: Requirement 8.5 - Clear local auth state even if API fails or times out
      // We intentionally ignore errors here - logout should always succeed locally
    } finally {
      // Always clear auth state and redirect, regardless of API result
      // Validates: Requirement 8.3 - Clear all tokens and user data from memory and storage
      storeClearAuth();
      // Drop a root admin's "view as branch" choice with the session.
      useBranchScopeStore.getState().clear();
      
      // Reset loading state
      setIsLoggingOut(false);
      
      // Validates: Requirement 8.4, 8.6 - Redirect to login page
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }, [accessToken, storeClearAuth]);

  /**
   * Clear auth state without API call
   * Passes through to the store's clearAuth method
   * 
   * Validates: Requirement 4.5 - Clear all authentication state
   */
  const clearAuth = useCallback((): void => {
    storeClearAuth();
    useBranchScopeStore.getState().clear();
  }, [storeClearAuth]);

  return {
    isAuthenticated,
    // isLoading is true while hydrating from storage
    // Validates: Requirement 10.1 - Loading state during hydration
    isLoading: !isHydrated,
    isLoggingOut,
    user,
    accessToken,
    login,
    logout,
    clearAuth,
  };
}

export default useAuth;
