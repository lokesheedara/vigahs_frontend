/**
 * Auth Cookie Management
 *
 * Provides utilities for managing the authentication cookie that enables
 * server-side route protection via Next.js middleware.
 *
 * Since Zustand persists to localStorage/sessionStorage (not accessible on the server),
 * we use a cookie to signal authentication status to the middleware.
 *
 * **Validates: Requirements 7.1, 7.2, 7.6**
 * - 7.1: Enable middleware to intercept navigation before page rendering
 * - 7.2: Allow middleware to detect unauthenticated users
 * - 7.6: Allow middleware to detect authenticated users on auth pages
 */

/**
 * Cookie name for authentication status
 * Must match the constant in middleware.ts
 */
export const AUTH_COOKIE_NAME = 'vigahs-auth-token';

/**
 * Default cookie expiration: 7 days (for "remember me" enabled)
 */
const COOKIE_MAX_AGE_REMEMBER = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Session cookie (for "remember me" disabled)
 * No max-age means the cookie expires when the browser closes
 */
const COOKIE_SESSION = -1;

/**
 * Set the authentication cookie
 *
 * @param token - The access token (or a simple indicator like 'authenticated')
 * @param rememberMe - Whether to persist the cookie beyond the browser session
 *
 * Note: We only store a simple indicator, not the actual token, for security.
 * The actual token is stored in localStorage/sessionStorage.
 */
export function setAuthCookie(token: string, rememberMe: boolean = false): void {
  if (typeof document === 'undefined') return;

  // Store a simple indicator that the user is authenticated
  // The actual token is stored in Zustand/storage
  const value = 'authenticated';

  // Build cookie string
  let cookieString = `${AUTH_COOKIE_NAME}=${encodeURIComponent(value)}; path=/; SameSite=Lax`;

  // Add max-age for persistent cookies (remember me)
  if (rememberMe) {
    cookieString += `; max-age=${COOKIE_MAX_AGE_REMEMBER}`;
  }

  // In production, add Secure flag
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
    cookieString += '; Secure';
  }

  document.cookie = cookieString;
}

/**
 * Remove the authentication cookie
 *
 * Sets the cookie with an expired date to delete it.
 */
export function clearAuthCookie(): void {
  if (typeof document === 'undefined') return;

  // Set cookie with expired date to delete it
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

/**
 * Check if the auth cookie exists
 *
 * @returns true if the auth cookie is present
 */
export function hasAuthCookie(): boolean {
  if (typeof document === 'undefined') return false;

  return document.cookie
    .split(';')
    .some((cookie) => cookie.trim().startsWith(`${AUTH_COOKIE_NAME}=`));
}
