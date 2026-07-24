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
  BRANCHES: {
    /** GET - List branches (root: all, branch admin: own only) */
    LIST: '/branches',
  },
  INVOICES: {
    /**
     * Collection route for list (GET) and upload (POST).
     * NOTE: the trailing slash is required — calling `/invoices` triggers a
     * 307 redirect that can drop credentials.
     */
    ROOT: '/invoices/',
    /** GET metadata / DELETE a single invoice by id */
    DETAIL: (id: string) => `/invoices/${id}`,
    /** GET raw file bytes for a single invoice by id */
    DOWNLOAD: (id: string) => `/invoices/${id}/download`,
  },
} as const;

/** Type helper for endpoint values */
export type AuthEndpoint = (typeof API_ENDPOINTS.AUTH)[keyof typeof API_ENDPOINTS.AUTH];
