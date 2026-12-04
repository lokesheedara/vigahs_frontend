// lib/api/interceptors.ts
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { axiosInstance } from './client';
import { useAuthStore } from '@/src/stores/auth-store';
import { handle401Response, isRefreshFailure } from '@/src/lib/auth/token-manager';
import { API_ENDPOINTS } from './endpoints';

/**
 * Extended Axios request config to track retry attempts
 */
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

/**
 * Auth calls whose 401 means "wrong credentials" or "session over", never
 * "access token expired". Refreshing and retrying them would replace the real
 * error (e.g. "Invalid email or password") with a refresh-token error.
 */
const NO_REFRESH_ENDPOINTS = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGOUT,
];

/** Whether a request URL (relative or absolute) is one of the auth calls above. */
export function isNoRefreshRequest(url: string | undefined): boolean {
  if (!url) return false;
  const path = url.split('?')[0].replace(/\/+$/, '');
  return NO_REFRESH_ENDPOINTS.some((endpoint) => path === endpoint || path.endsWith(endpoint));
}

/**
 * Setup request interceptor for automatic Bearer token injection
 *
 * This interceptor reads the access token from the auth store synchronously
 * using getState() (not as a React hook) and attaches it to all outgoing
 * requests when available.
 *
 * Validates: Requirements 5.2, 5.4
 * - Requirement 5.2: API_Client SHALL automatically attach Bearer token from Auth_Store
 * - Requirement 5.4: Send request without Authorization header when no token present
 */
export function setupRequestInterceptor(): void {
  axiosInstance.interceptors.request.use((config) => {
    // Get the access token from the auth store synchronously
    const accessToken = useAuthStore.getState().accessToken;

    // Only attach Authorization header if token exists and is non-empty
    if (accessToken && accessToken.length > 0) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  });
}

/**
 * Clear authentication state and redirect to login page
 *
 * Validates: Requirement 6.4
 * - Clear all authentication state
 * - Redirect to login page
 */
function handleAuthFailure(): void {
  // Clear auth state using the store's clearAuth method
  useAuthStore.getState().clearAuth();

  // Redirect to login page
  // Only redirect if we're in a browser environment
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
}

/**
 * Setup response interceptor for handling 401 responses and token refresh
 *
 * This interceptor:
 * 1. Catches 401 responses
 * 2. Calls handle401Response() from token manager
 * 3. If refresh succeeds, retries the original request with new token
 * 4. If refresh fails (401/403/timeout/network error), clears auth and redirects to login
 * 5. For non-401 errors, propagates normally
 *
 * Validates: Requirements 6.4, 5.7, 5.8
 * - Requirement 6.4: If token refresh returns 401/403, times out, or network error, clear auth and redirect to login
 * - Requirement 5.7: If request exceeds 30 second timeout, reject with timeout error
 * - Requirement 5.8: If network/server error occurs, propagate to calling code for handling
 */
export function setupResponseInterceptor(): void {
  axiosInstance.interceptors.response.use(
    // Success handler - pass through successful responses
    (response) => response,

    // Error handler - handle 401s and other errors
    async (error: AxiosError) => {
      const originalRequest = error.config as ExtendedAxiosRequestConfig | undefined;

      // If no config, we can't retry - propagate the error
      if (!originalRequest) {
        return Promise.reject(error);
      }

      // Check if this is a 401 response that we should attempt to refresh
      // A 401 from login/refresh/logout is the answer itself: pass it through
      // so the caller can show it (e.g. "Invalid email or password").
      if (error.response?.status === 401 && isNoRefreshRequest(originalRequest.url)) {
        return Promise.reject(error);
      }

      if (error.response?.status === 401 && !originalRequest._retry) {
        // Mark this request as a retry attempt to prevent infinite loops
        originalRequest._retry = true;

        try {
          // Attempt to refresh the token
          const newAccessToken = await handle401Response();

          // Update the Authorization header with the new token
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          // Retry the original request with the new token
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          // Refresh failed (rejected, timed out, unreachable) or there was no
          // refresh token to use: the session is over, so sign out.
          // Validates: Requirement 6.4
          if (isRefreshFailure(refreshError) || !useAuthStore.getState().refreshToken) {
            handleAuthFailure();
          }

          // Propagate the original 401 rather than the internal refresh error,
          // so callers show a meaningful message.
          return Promise.reject(error);
        }
      }

      // For non-401 errors (including timeout and network errors), propagate normally
      // Validates: Requirements 5.7, 5.8
      // - Timeout errors (ECONNABORTED) are propagated to calling code
      // - Network errors (ERR_NETWORK) are propagated to calling code
      // - Server errors (5xx) are propagated to calling code
      return Promise.reject(error);
    }
  );
}

/**
 * Guard against double-registration (e.g. React StrictMode mounting the
 * provider twice in development, or a hot reload). Registering the same
 * interceptors twice would attach a duplicate Authorization header and run the
 * refresh flow twice per 401.
 */
let interceptorsInstalled = false;

/**
 * Initialize all API interceptors. Idempotent — safe to call more than once.
 * Call this once during application initialization (see `Providers`).
 */
export function setupInterceptors(): void {
  if (interceptorsInstalled) return;
  interceptorsInstalled = true;
  setupRequestInterceptor();
  setupResponseInterceptor();
}
