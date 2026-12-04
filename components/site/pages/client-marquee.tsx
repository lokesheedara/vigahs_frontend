import { cn } from "@/lib/utils";

/**
 * Infinite marquee of client names. The list is repeated so the half-width
 * translate in `animate-marquee` loops seamlessly; the copy is hidden from
 * assistive tech and the track pauses on hover.
 */
export function ClientMarquee({ names }: { names: readonly string[] }) {
  const half = [...names, ...names];
  return (
    <div>
      <ul className="sr-only">
        {names.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className="group overflow-hidden"
        style={{
          maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
          WebkitMaskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
        }}
      >
        <div className={cn("flex w-max animate-marquee [--marquee-duration:45s] hover:[animation-play-state:paused]")}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {half.map((n, i) => (
                <span
                  key={`${copy}-${i}`}
                  className="font-display px-8 py-4 text-2xl tracking-tight text-foam/45 transition-colors duration-300 hover:text-foam sm:px-12 sm:text-3xl"
                >
                  {n}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
