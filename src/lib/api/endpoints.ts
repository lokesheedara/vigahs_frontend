/**
 * API Endpoint Constants
 *
 * Centralized definition of all API endpoints used in the application.
 * These constants ensure consistency across the codebase and make
 * endpoint changes easier to manage.
 */

export const API_ENDPOINTS = {
  AUTH: {
    /** POST - Authenticate user with email and password */
    LOGIN: '/auth/login',
    /** POST - Refresh access token using refresh token */
    REFRESH: '/auth/refresh',
    /** GET - Get current user profile */
    ME: '/auth/me',
    /** POST - Invalidate session and logout */
    LOGOUT: '/auth/logout',
  },
} as const;

/** Type helper for endpoint values */
export type AuthEndpoint = (typeof API_ENDPOINTS.AUTH)[keyof typeof API_ENDPOINTS.AUTH];
