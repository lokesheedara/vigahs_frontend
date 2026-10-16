"use client";

import { motion, useReducedMotion } from "framer-motion";

interface LoginCardProps {
  children: React.ReactNode;
}

/**
 * LoginCard — heading and frame for the sign-in form on the auth layout's
 * form column.
 *
 * Validates: Requirements 1.1, 1.7, 1.9
 */
export function LoginCard({ children }: LoginCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="w-full"
    >
      <div className="mb-8">
        <h2 className="font-heading text-[1.75rem] leading-tight font-semibold text-foreground">
          Sign in
        </h2>
        <p className="mt-2 text-[0.9375rem] text-muted-foreground">
          Use the work email your administrator set up for you.
        </p>
      </div>

      {children}

      <p className="mt-8 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
        Forgot your password? Ask your root administrator to reset it from the
        Admins page.
      </p>
    </motion.div>
  );
}
