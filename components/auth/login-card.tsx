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
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-slate-950/50 backdrop-blur-xl sm:p-8">
        {/* Brand mark — only visible when the hero panel is hidden */}
        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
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

        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-white">Welcome aboard</h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Sign in to your fleet command console.
          </p>
        </div>

        {children}

        <p className="mt-6 text-center text-xs text-slate-500">
          Secure access · Your session is encrypted end to end.
        </p>
      </div>
    </motion.div>
  );
}
