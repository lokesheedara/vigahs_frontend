"use client";

import { useAuth } from "@/src/hooks/use-auth";
import { isRootAdmin } from "@/src/lib/auth/roles";
import { LoadingState } from "@/components/shared/data-states";
import { RootAdminDashboard } from "@/components/dashboard/views/root-admin-dashboard";
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard";

/**
 * Dashboard entry point.
 *
 * A single route renders one of two role-specific overviews:
 * - ROOT_ADMIN sees the organization-wide dashboard (all branches/admins).
 * - ADMIN sees their branch-scoped dashboard.
 *
 * The protected layout guarantees an authenticated user is present, but we
 * guard defensively in case of a transient null during hydration.
 */
export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return <LoadingState label="Loading your dashboard…" />;
  }

  return isRootAdmin(user) ? (
    <RootAdminDashboard user={user} />
  ) : (
    <AdminDashboard user={user} />
  );
}
