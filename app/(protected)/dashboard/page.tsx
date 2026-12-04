"use client";

import { useAuth } from "@/src/hooks/use-auth";
import { useBranchScope } from "@/src/hooks/use-branch-scope";
import { LoadingState } from "@/components/shared/data-states";
import { RootAdminDashboard } from "@/components/dashboard/views/root-admin-dashboard";
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard";

/**
 * Dashboard entry point.
 *
 * Navigation lives in the console sidebar; this route picks the overview for
 * the console's branch scope:
 * - ROOT_ADMIN on the company view sees the organisation-wide dashboard.
 * - ROOT_ADMIN viewing as a branch, and a branch ADMIN, see that branch's dashboard.
 *
 * The protected layout guarantees an authenticated user is present, but we
 * guard defensively in case of a transient null during hydration.
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const { isRoot, isViewingAs, branchId } = useBranchScope();

  if (!user) {
    return <LoadingState label="Loading your dashboard…" />;
  }

  if (isRoot && !isViewingAs) return <RootAdminDashboard />;
  // Keyed so switching branch replays the entrance instead of morphing figures.
  return <AdminDashboard key={branchId ?? "own"} branchId={branchId} />;
}
