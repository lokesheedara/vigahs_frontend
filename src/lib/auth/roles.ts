// lib/auth/roles.ts
import type { User, UserRole } from "@/src/types/auth";

/** Type guard: is this user the tenant-wide ROOT_ADMIN? */
export function isRootAdmin(user: Pick<User, "role"> | null | undefined): boolean {
  return user?.role === "ROOT_ADMIN";
}

/** Type guard: is this user a branch-scoped ADMIN? */
export function isBranchAdmin(user: Pick<User, "role"> | null | undefined): boolean {
  return user?.role === "ADMIN";
}

/** Human-readable label for a role. */
export function roleLabel(role: UserRole): string {
  switch (role) {
    case "ROOT_ADMIN":
      return "Root Administrator";
    case "ADMIN":
      return "Branch Administrator";
    default:
      return role;
  }
}

/**
 * Routes that only ROOT_ADMIN may access. Branch admins are redirected to
 * the dashboard if they attempt to reach these.
 */
export const ROOT_ONLY_ROUTE_PREFIXES = ["/branches", "/admins"] as const;

/** Whether the given pathname belongs to a ROOT_ADMIN-only section. */
export function isRootOnlyRoute(pathname: string): boolean {
  return ROOT_ONLY_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
