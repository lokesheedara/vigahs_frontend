"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Mail, Lock, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { loginSchema } from "@/src/lib/auth/validators";
import { cn } from "@/lib/utils";
import { z } from "zod";

interface LoginFormProps {
  onSuccess: (redirectUrl?: string) => void;
  redirectUrl?: string;
  /** Optional login handler that receives credentials - if provided, called instead of default behavior */
  onLogin?: (credentials: { email: string; password: string; rememberMe: boolean }) => Promise<void>;
  /** Whether the login request is in progress (used when onLogin is provided) */
  isLoading?: boolean;
}

// Define the form input type explicitly to match what react-hook-form expects
type LoginFormInput = z.input<typeof loginSchema>;
type LoginFormOutput = z.output<typeof loginSchema>;

/**
 * LoginForm Component
 *
 * A form component for user authentication with email, password, and remember me fields.
 * Uses React Hook Form with Zod validation for form state management.
 *
 * **Validates:** Requirements 1.2, 1.4, 1.5, 1.6, 2.3, 2.4, 2.5, 2.6
 */
function LoginForm({ onSuccess, redirectUrl, onLogin, isLoading = false }: LoginFormProps) {
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    clearErrors,
    watch,
  } = useForm<LoginFormInput, unknown, LoginFormOutput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
    mode: "onBlur",
  });

  // Watch email and password fields for error clearing
  const emailValue = watch("email");
  const passwordValue = watch("password");

  // Clear email error within 100ms when field is corrected
  React.useEffect(() => {
    if (errors.email && emailValue) {
      const timer = setTimeout(() => {
        // Re-validate to check if error should be cleared
        const atCount = (emailValue.match(/@/g) || []).length;
        if (atCount === 1) {
          const [localPart, domain] = emailValue.split("@");
          if (localPart && domain && domain.includes(".")) {
            const dotIndex = domain.indexOf(".");
            const beforeDot = domain.substring(0, dotIndex);
            const afterDot = domain.substring(dotIndex + 1);
            if (beforeDot && afterDot) {
              clearErrors("email");
            }
          }
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [emailValue, errors.email, clearErrors]);

  // Clear password error within 100ms when field is corrected
  React.useEffect(() => {
    if (errors.password && passwordValue) {
      const timer = setTimeout(() => {
        const trimmed = passwordValue.trim();
        if (trimmed.length >= 8 && trimmed.length <= 128) {
          clearErrors("password");
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [passwordValue, errors.password, clearErrors]);

  const onSubmit = async (data: LoginFormOutput) => {
    // If onLogin is provided, use it to handle the actual API call
    if (onLogin) {
      try {
        await onLogin({
          email: data.email,
          password: data.password,
          rememberMe: data.rememberMe,
        });
        onSuccess(redirectUrl);
      } catch {
        // Error handling is done by the onLogin callback
        // No need to do anything here - the form will reset isSubmitting
      }
      return;
    }
    
    // Default behavior - just log and call onSuccess
    // Note: The actual login mutation should be provided via onLogin prop
    console.log("Login submitted:", { email: data.email, rememberMe: data.rememberMe });
    onSuccess(redirectUrl);
  };

  // Combined loading state from form submission and external isLoading prop
  const isProcessing = isSubmitting || isLoading;

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      noValidate
    >
      {/* Email Field */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-slate-300">
          Email
        </Label>
        <div className="group relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-sky-300"
            aria-hidden="true"
          />
          <Input
            id="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            disabled={isProcessing}
            className={cn(
              "h-12 rounded-xl border-white/10 bg-white/5 pl-10 text-white placeholder:text-slate-500 focus-visible:border-sky-400/60 focus-visible:ring-sky-400/20",
              errors.email && "border-destructive ring-destructive/20"
            )}
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p
            id="email-error"
            role="alert"
            aria-live="assertive"
            className="text-sm text-destructive"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-slate-300">
          Password
        </Label>
        <div className="group relative">
          <Lock
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-sky-300"
            aria-hidden="true"
          />
          <PasswordInput
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            showPassword={showPassword}
            onToggleVisibility={togglePasswordVisibility}
            error={errors.password?.message}
            disabled={isProcessing}
            className={cn(
              "h-12 rounded-xl border-white/10 bg-white/5 pl-10 text-white placeholder:text-slate-500 focus-visible:border-sky-400/60 focus-visible:ring-sky-400/20",
              errors.password && "border-destructive ring-destructive/20"
            )}
            {...register("password")}
          />
        </div>
        {errors.password && (
          <p
            id="password-error"
            role="alert"
            aria-live="assertive"
            className="text-sm text-destructive"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Remember Me and Forgot Password Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Controller
            name="rememberMe"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="remember-me"
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={isProcessing}
              />
            )}
          />
          <Label
            htmlFor="remember-me"
            className="cursor-pointer text-sm font-normal text-slate-300"
          >
            Remember Me
          </Label>
        </div>
        <Link
          href="/auth/forgot-password"
          className="rounded-sm text-sm text-sky-400 underline-offset-4 hover:text-sky-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          Forgot Password
        </Link>
      </div>

      {/* Sign In Button */}
      <Button
        type="submit"
        className="mt-1 h-12 w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-[15px] font-semibold text-white shadow-lg shadow-blue-950/40 hover:from-sky-400 hover:to-blue-500 focus-visible:ring-sky-400/50"
        disabled={isProcessing}
      >
        {isProcessing ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Signing In...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            Sign In
            <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-0.5" />
          </span>
        )}
      </Button>
    </form>
  );
}

export { LoginForm };
export type { LoginFormProps };
