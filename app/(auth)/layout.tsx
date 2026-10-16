import { AuthHero } from "@/components/auth/auth-hero";
import { BrandMark } from "@/components/shared/brand-mark";
import { ChartContours } from "@/components/shared/chart-contours";

/**
 * Auth Layout Wrapper
 *
 * Split screen for authentication pages:
 * - Left (lg and up): the navy chart panel with the brand and what the
 *   console covers.
 * - Right: the auth form on a plain surface that follows the app theme.
 * - Below lg the chart panel shrinks to a brand band above the form.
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
    <div className="grid min-h-screen w-full bg-card lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="hidden lg:block">
        <AuthHero />
      </div>

      <div className="flex min-h-screen flex-col">
        {/* Brand band — stands in for the chart panel on small screens */}
        <div className="chart-panel relative isolate overflow-hidden px-5 py-5 lg:hidden">
          <div className="chart-graticule absolute inset-0 -z-10" aria-hidden="true" />
          <ChartContours className="absolute inset-0 -z-10 h-full w-full" />
          <BrandMark tone="ink" size={40} />
        </div>
        <div className="h-0.5 bg-signal" aria-hidden="true" />

        <div className="flex flex-1 justify-center px-5 pt-10 pb-12 sm:px-10 sm:pt-16 lg:items-center lg:py-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
