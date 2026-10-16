"use client";

import { useAuth } from "@/src/hooks/use-auth";
import { isRootAdmin } from "@/src/lib/auth/roles";
import { LoadingState } from "@/components/shared/data-states";
import { LauncherHome } from "@/components/dashboard/launcher-home";
import { RootAdminDashboard } from "@/components/dashboard/views/root-admin-dashboard";
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard";

/**
 * Dashboard entry point.
 *
 * A single route renders the module launcher followed by a role-specific overview:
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

  return (
    <div className="space-y-10">
      <LauncherHome user={user} />
      {isRootAdmin(user) ? (
        <RootAdminDashboard />
      ) : (
        <AdminDashboard />
      )}
    </div>
  );
}
