import { Boxes, Truck, Wallet, Users } from "lucide-react";

import { BrandMark } from "@/components/shared/brand-mark";
import { ChartContours } from "@/components/shared/chart-contours";

/** What the console actually covers, in the words staff use for it. */
const MODULES = [
  { icon: Truck, label: "Vehicles, EMIs and inspections" },
  { icon: Boxes, label: "Inventory and invoices" },
  { icon: Wallet, label: "Petty cash by branch" },
  { icon: Users, label: "Staff, leave and attendance" },
];

/**
 * AuthHero: the navy chart panel on the left of the sign-in screen (lg and
 * up). Depth contours and a lat/long graticule give it the look of a nautical
 * chart; the copy says plainly what the console is for.
 */
export function AuthHero() {
  return (
    <div className="chart-panel relative isolate flex h-full flex-col overflow-hidden px-12 py-12 text-white xl:px-16">
      <div className="chart-graticule absolute inset-0 -z-10" aria-hidden="true" />
      <ChartContours fade="bottom-left" className="absolute inset-0 -z-10 h-full w-full" />

      <BrandMark tone="ink" size={44} />

      <div className="mt-auto max-w-lg">
        <h1 className="font-heading text-[2.5rem] leading-[1.1] font-semibold xl:text-5xl">
          The operations console for every Vigahs branch.
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-white/70">
          Fleet, stock, cash and people, kept in one place and scoped to the
          branches you manage.
        </p>

        <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/12 pt-8">
          {MODULES.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm text-white/80">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/8 ring-1 ring-white/12">
                <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-12 text-xs text-white/45">Vigahs Technologies Pte Ltd, since 2004</p>
    </div>
  );
}
