// lib/api/base-url.ts

/**
 * Where the browser sends API requests.
 *
 * Defaults to `/api/v1` on the site's own origin: the Next.js server forwards
 * those requests to the backend (app/api/v1/[...path]/route.ts), so no backend
 * address is baked into the client bundle, there is no CORS, and auth cookies
 * are first-party. Set NEXT_PUBLIC_API_BASE_URL only to call a backend
 * directly from the browser.
 */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1';
