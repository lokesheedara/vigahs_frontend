import { AuthHero } from "@/components/auth/auth-hero";

/**
 * Auth Layout Wrapper
 *
 * Immersive split-screen shell for authentication pages, themed for a
 * multi-company shipping/fleet operator:
 * - Left: branded, animated "command bridge" hero (>= lg screens)
 * - Right: the auth card (login form, etc.), vertically centered
 * - A single maritime "chart" scene spans the whole viewport so the card
 *   reads as glass sitting on the same surface as the hero.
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
    <div className="dark auth-scene relative min-h-screen w-full text-white lg:grid lg:grid-cols-[1.05fr_minmax(0,0.95fr)]">
      <AuthHero />

      <div className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:min-h-0 lg:px-10">
        {/* Soft glow behind the card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
        >
          <div className="absolute inset-0 auth-grid opacity-60" />
        </div>
        <div className="relative z-10 w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  );
}
