"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import logo from "@/public/logo.png";

interface LoginCardProps {
  children: React.ReactNode;
}

/**
 * LoginCard — glass authentication panel for the fleet-command auth scene.
 *
 * Features:
 * - Frosted, translucent card that sits on the shared maritime background
 * - Compact brand mark shown on small screens (hero is hidden there)
 * - "Welcome aboard" heading with sign-in context
 * - Framer Motion entrance animation
 *
 * Validates: Requirements 1.1, 1.7, 1.9
 */
export function LoginCard({ children }: LoginCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full"
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-slate-950/50 backdrop-blur-xl sm:p-10">
        {/* Accent hairline along the top edge */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
        {/* Soft corner glow to echo the radar */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-sky-500/10 blur-3xl" />

        {/* Brand mark — only visible when the hero panel is hidden */}
        <div className="relative mb-6 flex items-center gap-2.5 lg:hidden">
          <Image
            src={logo}
            alt="Vigahs logo"
            width={36}
            height={36}
            priority
            placeholder="blur"
            className="h-9 w-9 rounded-lg object-contain ring-1 ring-white/10"
          />
          <span className="text-sm font-semibold tracking-[0.2em] text-white">
            VIGAHS
          </span>
        </div>

        <div className="relative mb-6">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200">
            <span className="auth-ping h-1.5 w-1.5 rounded-full bg-sky-300" />
            Secure sign-in
          </span>
          <h2 className="text-3xl font-semibold text-white">Welcome aboard</h2>
          <p className="mt-2 text-[15px] text-slate-400">
            Sign in to your fleet command console.
          </p>
        </div>

        {children}

        <p className="relative mt-7 text-center text-xs text-slate-500">
          Secure access · Your session is encrypted end to end.
        </p>
      </div>
    </motion.div>
  );
}
