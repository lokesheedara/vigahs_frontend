"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

import logo from "@/public/logo.png";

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
      className={[
        "relative w-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-hull/60 p-6 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)] backdrop-blur-xl sm:p-9",
        // Form fields: dark, bordered, sea-blue focus ring.
        "[&_input]:rounded-xl [&_input]:border-white/10 [&_input]:bg-abyss-deep/60 [&_input]:text-foam [&_input]:shadow-none",
        "[&_input]:border-white/10! [&_input]:bg-abyss-deep/60! [&_input]:placeholder:text-mist/60",
        "[&_input:focus-visible]:border-sea! [&_input:focus-visible]:ring-sea/30!",
        "[&_input[aria-invalid=true]]:border-destructive/60!",
        "[&_.group:focus-within>svg]:text-sea",
        // Primary action: bronze.
        "[&_button[type=submit]]:rounded-xl [&_button[type=submit]]:bg-bronze! [&_button[type=submit]]:bg-none! [&_button[type=submit]]:text-on-bronze!",
        "[&_button[type=submit]]:shadow-[0_10px_30px_-10px_color-mix(in_oklab,var(--p-bronze)_55%,transparent)]! [&_button[type=submit]]:focus-visible:ring-sea/50",
      ].join(" ")}
    >
      <div
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sea/50 to-transparent"
        aria-hidden="true"
      />

      <div className="mb-8">
        <Image
          src={logo}
          alt=""
          width={44}
          height={44}
          className="mb-6 size-11 rounded-full bg-white object-contain ring-1 ring-white/20 lg:hidden"
        />
        <h2 className="font-display text-[1.75rem] font-bold text-foam sm:text-3xl">
          Sign in
        </h2>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">
          Use the work email your administrator set up for you.
        </p>
      </div>

      {children}

      <p className="mt-8 border-t border-white/10 pt-6 text-sm leading-relaxed text-mist">
        Forgot your password? Ask your root administrator to reset it from the
        Admins page.
      </p>
    </motion.div>
  );
}
