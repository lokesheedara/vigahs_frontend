"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/src/hooks/use-auth";

/**
 * Dashboard Page Component
 * 
 * A placeholder dashboard page that serves as the main landing page for
 * authenticated users. Displays a welcome greeting with the user's name
 * and provides logout functionality.
 * 
 * Features:
 * - User greeting with display name
 * - Logout button with loading state
 * - Responsive container layout
 * 
 * This page is protected by:
 * 1. The (protected) route group layout
 * 2. Next.js middleware
 * 
 * Validates: Requirements 3.6, 7.4
 * - Requirement 3.6: Redirect to protected dashboard route after login
 * - Requirement 7.4: Redirect to original destination after successful login
 */
export default function DashboardPage() {
  const { user, logout, isLoggingOut } = useAuth();

  return (
    <div className="container mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">
          Welcome, {user?.display_name || "User"}
        </h1>
        <Button
          onClick={logout}
          disabled={isLoggingOut}
          variant="outline"
        >
          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
      <p className="text-muted-foreground">
        This is a placeholder dashboard page. More content will be added here.
      </p>
    </div>
  );
}
