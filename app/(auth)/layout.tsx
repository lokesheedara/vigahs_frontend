import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AuthHero } from "@/components/auth/auth-hero";

/**
 * Auth Layout Wrapper
 *
 * Always dark and in the public-site style (`dark site`), whatever theme the
 * ERP is using:
 * - A full-viewport abyss field with caustic light, a blueprint grid and a
 *   slow bronze/sea glow (static under reduced motion).
 * - Left (lg and up): a quiet atmospheric panel with the seal and one line on
 *   what the console is for.
 * - Right: the auth content, centred in its column (centred on the whole
 *   screen below lg).
 * - A "Back to website" link sits top-left on every size.
 *
 * Validates: Requirements 9.1-9.5
 * - 9.1: Full-viewport container with centered content
 * - 9.2: Distinct decorative background behind the content card
 * - 9.4: Content constrained and centered within its column
 * - 9.5: Collapses to a single centered column below the lg breakpoint
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark site relative isolate min-h-screen w-full overflow-hidden bg-abyss-deep text-foam">
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-abyss via-abyss to-abyss-deep" />
        <div className="caustics absolute inset-0" />
        <div className="blueprint-grid absolute inset-0 opacity-70" />
        <div className="auth-glow-sea absolute -left-[10%] top-[8%] h-[34rem] w-[34rem] rounded-full bg-sea/15 blur-[120px]" />
        <div className="auth-glow-bronze absolute -right-[8%] bottom-[-10%] h-[30rem] w-[30rem] rounded-full bg-bronze/12 blur-[130px]" />
      </div>
      <style>{`
        @keyframes auth-drift-a { 0%,100% { transform: translate3d(0,0,0) scale(1); opacity: .9; } 50% { transform: translate3d(6%,4%,0) scale(1.12); opacity: 1; } }
        @keyframes auth-drift-b { 0%,100% { transform: translate3d(0,0,0) scale(1.05); opacity: .8; } 50% { transform: translate3d(-5%,-6%,0) scale(.95); opacity: 1; } }
        .auth-glow-sea { animation: auth-drift-a 26s ease-in-out infinite; }
        .auth-glow-bronze { animation: auth-drift-b 32s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .auth-glow-sea, .auth-glow-bronze { animation: none; }
        }
      `}</style>

      <Link
        href="/"
        className="group absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-mist transition-colors hover:text-foam focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sea sm:left-8 sm:top-7"
      >
        <ArrowLeft
          className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5 motion-reduce:transition-none"
          aria-hidden="true"
        />
        Back to website
      </Link>

      <div className="grid min-h-screen w-full lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <AuthHero />
        </div>

        <div className="flex min-h-screen items-center justify-center px-4 pb-10 pt-24 sm:px-8 lg:px-12 lg:py-12">
          <div className="w-full max-w-[440px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
