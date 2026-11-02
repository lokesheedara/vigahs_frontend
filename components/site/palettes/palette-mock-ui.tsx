import { cn } from "@/lib/utils";

const SIDEBAR_ITEMS = [
  { label: "Overview", active: true },
  { label: "Vehicles", active: false },
  { label: "Petty cash", active: false },
] as const;

const STATS = [
  { label: "Load tested", figure: "128 t", accent: true },
  { label: "Utilisation", figure: "94%", accent: false },
  { label: "Open jobs", figure: "12", accent: false },
] as const;

/** Tested (sea) against booked (bronze) per day, as a share of the tallest bar. */
const BARS = [
  { tested: 45, booked: 30 },
  { tested: 60, booked: 42 },
  { tested: 38, booked: 55 },
  { tested: 78, booked: 50 },
  { tested: 66, booked: 72 },
  { tested: 92, booked: 60 },
] as const;

const CHIP = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1";

/**
 * A miniature of the product built only from palette utilities, so it recolours
 * with whichever palette's custom properties are in scope. Decorative: the card
 * around it carries the same information as text.
 */
export function PaletteMockUi() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-xl border border-steel bg-abyss text-foam">
      <div className="flex items-center justify-between gap-3 border-b border-steel bg-abyss-deep px-4 py-3">
        <span className="font-display text-sm tracking-wide">VIGAHS</span>
        <span className="hidden gap-4 text-xs text-mist sm:flex">
          <span>Services</span>
          <span>Yard</span>
          <span>Contact</span>
        </span>
        <span className="rounded-full bg-bronze px-4 py-1.5 text-xs font-semibold text-on-bronze">Staff login</span>
      </div>

      <div className="grid sm:grid-cols-[8.5rem_1fr]">
        <div className="flex gap-1 border-b border-steel bg-abyss-deep p-2 sm:flex-col sm:border-r sm:border-b-0">
          {SIDEBAR_ITEMS.map(({ label, active }) => (
            <span
              key={label}
              className={cn(
                "relative rounded-lg px-3 py-2 text-xs",
                active ? "bg-sea/10 font-medium text-foam" : "text-mist",
              )}
            >
              {active && <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-sea" />}
              {label}
            </span>
          ))}
        </div>

        <div className="space-y-3 p-3 sm:p-4">
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg bg-steel">
            {STATS.map(({ label, figure, accent }) => (
              <div key={label} className="bg-hull px-3 py-3">
                <div className="truncate text-[11px] text-mist">{label}</div>
                <div className={cn("font-display mt-1 text-xl tabular-nums sm:text-2xl", accent && "text-sea")}>
                  {figure}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-steel bg-hull p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] text-mist">
              <span>Tests this week</span>
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-sm bg-sea" />
                  Tested
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-sm bg-bronze" />
                  Booked
                </span>
              </span>
            </div>
            <div className="mt-3 flex h-20 items-end gap-2 border-b border-steel">
              {BARS.map(({ tested, booked }, index) => (
                <div key={index} className="flex h-full flex-1 items-end gap-0.5">
                  <span className="flex-1 rounded-t-sm bg-sea" style={{ height: `${tested}%` }} />
                  <span className="flex-1 rounded-t-sm bg-bronze" style={{ height: `${booked}%` }} />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className={cn(CHIP, "bg-ok/15 text-ok ring-ok/30")}>
              <span className="size-1.5 rounded-full bg-ok" />
              Passed
            </span>
            <span className={cn(CHIP, "bg-alarm/15 text-alarm ring-alarm/30")}>
              <span className="size-1.5 rounded-full bg-alarm" />
              Overdue
            </span>
            <span className={cn(CHIP, "bg-bronze/15 text-bronze ring-bronze/30")}>
              <span className="size-1.5 rounded-full bg-bronze" />
              Pending
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
