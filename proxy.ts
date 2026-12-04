/**
 * Next.js Proxy for Route Protection (formerly "middleware", renamed in Next 16)
 *
 * This middleware intercepts navigation requests to protect routes and handle
 * authentication-based redirects.
 *
 * IMPORTANT: Next.js middleware runs on the Edge runtime, which means it cannot
 * access browser localStorage/sessionStorage. Since the Zustand auth store persists
 * to browser storage (not cookies), this middleware uses a cookie-based approach
 * for server-side auth verification.
 *
 * The 'auth-token' cookie is set by the client-side code when authentication succeeds.
 * This allows the middleware to make routing decisions before page rendering.
 *
 * **Validates: Requirements 7.1, 7.2, 7.6**
 * - 7.1: Route_Guard SHALL intercept navigation requests to protected routes before page rendering
 * - 7.2: When Auth_Store.isAuthenticated is false, redirect to login page with redirect parameter
 * - 7.6: When authenticated user navigates to login page, redirect to dashboard
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Cookie name for authentication token
 * This cookie is set by client-side code when login succeeds
 */
export const AUTH_COOKIE_NAME = 'vigahs-auth-token';

/**
 * Public routes that don't require authentication
 * Routes matching these patterns are accessible without authentication
 *
 * **Validates: Requirements 7.7, 7.8**
 * - 7.7: Classify routes under /auth/* as public routes
 * - 7.8: Allow access to public routes without authentication
 */
const PUBLIC_ROUTE_PATTERNS = [
  // Public marketing site
  '/',
  '/services',
  '/services/(.*)',
  '/yard',
  '/about',
  '/contact',
  '/palettes',
  // Auth
  '/login',
  '/auth',
  '/auth/(.*)',
];

/**
 * Auth routes - routes that authenticated users should be redirected away from
 * If an authenticated user tries to access these, redirect to dashboard
 *
 * **Validates: Requirement 7.6**
 */
const AUTH_ROUTES = ['/login', '/auth/login'];

/**
 * Default redirect destination for authenticated users
 */
const DEFAULT_AUTHENTICATED_REDIRECT = '/dashboard';

/**
 * Default login route for unauthenticated users
 */
const LOGIN_ROUTE = '/login';

/**
 * Check if a path matches any of the given patterns
 *
 * @param path - The URL path to check
 * @param patterns - Array of patterns (can include wildcards)
 * @returns true if path matches any pattern
 */
function matchesPatterns(path: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    // Convert pattern to regex
    // Support (.*) for wildcard matching
    const regexPattern = pattern
      .replace(/[.+?^${}()|[\]\\]/g, '\\$&') // Escape special chars except ()
      .replace(/\\\(\\\.\*\\\)/g, '(.*)'); // Convert escaped (.*) back to a regex wildcard
    const regex = new RegExp(`^${regexPattern}$`);
    return regex.test(path);
  });
}

/**
 * Classify a route as public or protected
 *
 * @param pathname - The URL pathname to classify
 * @returns true if the route is public (no auth required)
 *
 * **Validates: Requirements 7.7, 7.8**
 * - 7.7: Routes under /auth/* are classified as public
 * - 7.8: Other routes are classified as protected by default
 */
export function isPublicRoute(pathname: string): boolean {
  return matchesPatterns(pathname, PUBLIC_ROUTE_PATTERNS);
}

/**
 * Check if a route is an auth route (login, register, etc.)
 * These routes should redirect to dashboard if user is already authenticated
 *
 * @param pathname - The URL pathname to check
 * @returns true if the route is an auth route
 */
export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.includes(pathname);
}

/**
 * Check if the request has a valid authentication cookie
 *
 * @param request - The incoming request
 * @returns true if the auth cookie exists and is not empty
 */
function hasAuthCookie(request: NextRequest): boolean {
  const authCookie = request.cookies.get(AUTH_COOKIE_NAME);
  return authCookie !== undefined && authCookie.value.length > 0;
}

/**
 * Build the login URL with a redirect parameter
 *
 * @param request - The incoming request
 * @param pathname - The original path to redirect back to after login
 * @returns The login URL with redirect parameter
 *
 * **Validates: Requirement 7.3**
 * - Preserve original destination URL as "redirect" query parameter
 */
function buildLoginUrl(request: NextRequest, pathname: string): URL {
  const loginUrl = new URL(LOGIN_ROUTE, request.url);
  
  // Only add redirect parameter for non-root paths
  if (pathname !== '/' && pathname !== '/dashboard') {
    loginUrl.searchParams.set('redirect', pathname);
  }
  
  return loginUrl;
}

/**
 * Next.js Middleware function
 *
 * Intercepts requests and handles authentication-based routing:
 * 1. Unauthenticated users accessing protected routes → redirect to login with redirect param
 * 2. Authenticated users accessing auth routes → redirect to dashboard
 * 3. All other cases → allow the request to proceed
 *
 * **Validates: Requirements 7.1, 7.2, 7.6**
 * - 7.1: Intercept navigation before page rendering
 * - 7.2: Redirect unauthenticated users to login with redirect parameter
 * - 7.6: Redirect authenticated users from login page to dashboard
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = hasAuthCookie(request);

  // Case 1: Authenticated user trying to access auth routes (login, etc.)
  // Redirect to dashboard
  // **Validates: Requirement 7.6**
  if (isAuthenticated && isAuthRoute(pathname)) {
    const dashboardUrl = new URL(DEFAULT_AUTHENTICATED_REDIRECT, request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // Case 2: Unauthenticated user trying to access protected route
  // Redirect to login with redirect parameter
  // **Validates: Requirements 7.1, 7.2**
  if (!isAuthenticated && !isPublicRoute(pathname)) {
    const loginUrl = buildLoginUrl(request, pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Case 3: Public route or authenticated access to protected route
  // Allow the request to proceed
  return NextResponse.next();
}

/**
 * Middleware configuration
 *
 * Defines which routes the middleware should run on.
 * Excludes:
 * - Static files (_next/static, favicon.ico, etc.)
 * - API routes (handled separately)
 * - Image optimization routes
 * - Other asset files
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api routes (start with /api/)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files with extensions (images, fonts, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2|ttf|eot)$).*)',
  ],
};
