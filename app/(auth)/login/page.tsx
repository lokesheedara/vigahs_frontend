"use client";

import { Suspense, useEffect, useCallback, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";

import { LoginCard } from "@/components/auth/login-card";
import { AuthLoading } from "@/components/auth/auth-loading";
import { LoginForm } from "@/src/components/auth/login-form";
import { useLogin } from "@/src/hooks/use-login";
import { useAuth } from "@/src/hooks/use-auth";

/** Hydration timeout in milliseconds (5 seconds) */
const HYDRATION_TIMEOUT_MS = 5000;

/**
 * Login Page Content Component
 *
 * Internal component that handles the actual login page logic.
 * Separated to allow for Suspense boundary wrapping around useSearchParams.
 */
function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoading, isAuthenticated } = useAuth();
  
  // Track if hydration timeout has occurred
  const [hydrationTimedOut, setHydrationTimedOut] = useState(false);
  // Track if redirect has been initiated (to prevent duplicate redirects)
  const redirectInitiated = useRef(false);
  // Track if timeout toast has been shown
  const timeoutToastShown = useRef(false);

  // Extract URL parameters
  const redirectUrl = searchParams.get("redirect") || undefined;
  const logoutSuccess = searchParams.get("logout") === "success";

  // Login mutation hook with error handling
  // Validates: Requirements 3.7, 3.8 - Error toasts for invalid credentials and network errors
  const { mutate: login, isPending } = useLogin({
    onSuccess: () => {
      // Validates: Requirements 3.6, 7.4 - Redirect to dashboard or original destination
      const destination = redirectUrl || "/dashboard";
      router.push(destination);
    },
    onError: (error) => {
      // Validates: Requirements 3.7, 3.8 - Show error toast with accessible announcement
      toast.error(error.message, {
        duration: 5000,
      });
    },
  });

  // Hydration timeout effect
  // Validates: Requirement 10.5 - Show error toast if hydration exceeds 5 seconds
  useEffect(() => {
    // Only set up timeout if still loading and timeout hasn't occurred yet
    if (!isLoading || hydrationTimedOut) {
      return;
    }

    const timeoutId = setTimeout(() => {
      // If still loading after 5 seconds, force show the login form and display error toast
      if (!timeoutToastShown.current) {
        timeoutToastShown.current = true;
        setHydrationTimedOut(true);
        toast.error("Session could not be restored. Please log in again.", {
          duration: 5000,
        });
      }
    }, HYDRATION_TIMEOUT_MS);

    return () => clearTimeout(timeoutId);
  }, [isLoading, hydrationTimedOut]);

  // Redirect to dashboard if authenticated
  // Validates: Requirement 10.3 - Redirect to dashboard if hydrated with authenticated user
  useEffect(() => {
    if (!isLoading && isAuthenticated && !redirectInitiated.current) {
      redirectInitiated.current = true;
      const destination = redirectUrl || "/dashboard";
      router.push(destination);
    }
  }, [isLoading, isAuthenticated, router, redirectUrl]);

  // Show success toast after logout redirect
  // Validates: Requirement 8.7 - Show success toast for 5 seconds
  useEffect(() => {
    if (logoutSuccess) {
      toast.success("You have been logged out successfully", {
        duration: 5000,
      });
      // Clean up the URL by removing the logout param
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete("logout");
      window.history.replaceState({}, "", newUrl.toString());
    }
  }, [logoutSuccess]);

  // Handle login submission
  // Validates: Requirement 3.1 - Send POST to /auth/login with credentials
  const handleLogin = useCallback(async (credentials: { email: string; password: string; rememberMe: boolean }) => {
    await login(credentials);
  }, [login]);

  // Handle successful form submission (called after login completes)
  const handleSuccess = useCallback(() => {
    // Redirect is handled in useLogin's onSuccess callback
  }, []);

  // Show loading skeleton during hydration (unless timeout occurred)
  // Validates: Requirement 10.1, 10.2 - Show full-page loading skeleton during hydration
  if (isLoading && !hydrationTimedOut) {
    return <AuthLoading />;
  }

  // If authenticated, don't render the form (redirect is happening)
  // Validates: Requirement 10.3 - Redirect to dashboard if hydrated with authenticated user
  if (isAuthenticated && !hydrationTimedOut) {
    return <AuthLoading />;
  }

  // Render login form with fade-in animation
  // Validates: Requirement 10.4 - Render login form with fade-in animation (200-400ms)
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <LoginCard>
        <LoginForm
          onSuccess={handleSuccess}
          redirectUrl={redirectUrl}
          onLogin={handleLogin}
          isLoading={isPending}
        />
      </LoginCard>
    </motion.div>
  );
}

/**
 * Login Page Component
 *
 * Renders the complete login page with:
 * - AuthLoading skeleton during auth hydration
 * - Automatic redirect to dashboard if authenticated
 * - LoginCard containing LoginForm with fade-in animation
 * - Redirect parameter handling for post-login navigation
 * - Success toast after logout redirect
 * - Error toasts for invalid credentials and network errors
 * - Hydration timeout error toast after 5 seconds
 *
 * Validates: Requirements 1.1-1.10, 3.6, 3.7, 3.8, 7.4, 8.7, 10.3, 10.4, 10.5, 11.6
 * - 1.1-1.10: Render complete login form within centered card
 * - 3.6: Redirect to protected dashboard route on success
 * - 3.7: Show error toast for 401 invalid credentials
 * - 3.8: Show connection error toast for timeout/network errors
 * - 7.4: Redirect to original destination from redirect param
 * - 8.7: Show success toast after logout redirect (5 seconds duration)
 * - 10.3: Redirect to dashboard if hydrated with authenticated user
 * - 10.4: Render login form with fade-in animation (200-400ms) when unauthenticated
 * - 10.5: Show error toast if hydration fails or exceeds 5 seconds
 * - 11.6: Toast announcements via aria-live region (polite)
 */
export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <LoginPageContent />
    </Suspense>
  );
}
