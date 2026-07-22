"use client";

import { Skeleton } from "@/components/ui/skeleton";

/**
 * AuthLoading Component
 * 
 * Full-page skeleton displayed during auth state hydration.
 * Matches the login form layout for a seamless transition when
 * hydration completes.
 * 
 * Validates: Requirements 10.1, 10.2
 */
export function AuthLoading() {
  return (
    <div className="w-full max-w-[400px] mx-auto space-y-6">
      {/* Logo placeholder - 64x64 pixels matching login card */}
      <div className="flex justify-center">
        <Skeleton className="h-16 w-16 rounded-lg" />
      </div>

      {/* Title and subtitle placeholders */}
      <div className="space-y-2 text-center">
        {/* "ERP System" title placeholder */}
        <Skeleton className="h-8 w-32 mx-auto" />
        {/* "Welcome back" subtitle placeholder */}
        <Skeleton className="h-4 w-48 mx-auto" />
      </div>

      {/* Form placeholders */}
      <div className="space-y-4">
        {/* Email input placeholder */}
        <div className="space-y-2">
          {/* Email label */}
          <Skeleton className="h-4 w-12" />
          {/* Email input field */}
          <Skeleton className="h-10 w-full" />
        </div>

        {/* Password input placeholder */}
        <div className="space-y-2">
          {/* Password label */}
          <Skeleton className="h-4 w-16" />
          {/* Password input field */}
          <Skeleton className="h-10 w-full" />
        </div>

        {/* Remember me checkbox and Forgot password link row */}
        <div className="flex items-center justify-between">
          {/* Remember me checkbox with label */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded-sm" />
            <Skeleton className="h-4 w-20" />
          </div>
          {/* Forgot password link */}
          <Skeleton className="h-4 w-28" />
        </div>

        {/* Submit button placeholder */}
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}
