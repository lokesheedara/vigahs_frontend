"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/src/hooks/use-auth";
import { AuthLoading } from "@/components/auth/auth-loading";
import { AppShell } from "@/components/dashboard/app-shell";
import { isRootAdmin, isRootOnlyRoute } from "@/src/lib/auth/roles";

/**
 * Protected Layout
 *
 * Wraps every authenticated route in the dashboard app shell and enforces two
 * guards on top of the server-side proxy:
 *
 * 1. Auth guard — redirects to `/login` once hydration confirms there is no
 *    authenticated session (fallback to the proxy cookie check).
 * 2. Role guard — a branch ADMIN who navigates to a ROOT_ADMIN-only section
 *    (e.g. `/branches`, `/admins`) is sent back to the dashboard, since those
 *    routes have no meaning for a single-branch admin.
 */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Auth guard
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  // Role guard for ROOT_ADMIN-only sections
  useEffect(() => {
    if (
      !isLoading &&
      isAuthenticated &&
      user &&
      !isRootAdmin(user) &&
      isRootOnlyRoute(pathname)
    ) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAuthenticated, user, pathname, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <AuthLoading />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Block a flash of ROOT-only content while the role-guard redirect is queued.
  if (user && !isRootAdmin(user) && isRootOnlyRoute(pathname)) {
    return null;
  }

  return <AppShell>{children}</AppShell>;
}
