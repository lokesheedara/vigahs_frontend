import { redirect } from 'next/navigation';

/**
 * Root Page - Redirects to Dashboard
 *
 * This page immediately redirects users to the dashboard.
 * The middleware will handle unauthenticated users by redirecting
 * them to the login page.
 *
 * **Validates: Requirement 7.6**
 * - When authenticated user navigates to root, redirect to dashboard
 * - Middleware handles unauthenticated case by redirecting to login
 */
export default function Home() {
  redirect('/dashboard');
}
