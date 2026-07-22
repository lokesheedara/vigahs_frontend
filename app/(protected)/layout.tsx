"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/hooks/use-auth";
import { AuthLoading } from "@/components/auth/auth-loading";

/**
 * Protected Layout Component
 * 
 * Layout wrapper for all routes under the (protected) route group.
 * Provides client-side authentication verification as a fallback
 * to the server-side middleware protection.
 * 
 * Behavior:
 * 1. Shows loading skeleton while auth state is hydrating
 * 2. Redirects to login if user is not authenticated (fallback protection)
 * 3. Renders children for authenticated users
 * 
 * Note: The primary route protection is handled by Next.js middleware.
 * This component provides an additional layer of protection for edge cases
 * where middleware might not catch the unauthenticated state.
 * 
 * Validates: Requirements 7.1, 7.2
 * - Requirement 7.1: Route guard intercepts navigation to protected routes before rendering
 * - Requirement 7.2: Redirect to login when isAuthenticated is false
 */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  /**
   * Redirect to login if not authenticated after hydration completes
   * This serves as a fallback to middleware protection
   * 
   * Validates: Requirement 7.2
   */
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  /**
   * Show loading skeleton while auth state is being hydrated from storage
   * Validates: Requirement 10.1 - Display loading state during hydration
   */
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AuthLoading />
      </div>
    );
  }

  /**
   * Return null while redirecting to prevent flash of protected content
   * The redirect is handled by the useEffect above
   */
  if (!isAuthenticated) {
    return null;
  }

  /**
   * Render children for authenticated users
   */
  return <>{children}</>;
}
