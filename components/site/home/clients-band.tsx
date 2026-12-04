import { clients, clientTypes } from "@/content/company";

/**
 * Clients as a slow tide of outlined names. Doubled list so the marquee loops
 * seamlessly; it pauses on hover.
 */
export function ClientsBand() {
  const loop = [...clients, ...clients];

  return (
    <section className="relative overflow-hidden py-24" aria-labelledby="clients-heading">
      <div className="mx-auto mb-10 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-6">
        <h2 id="clients-heading" className="text-3xl sm:text-4xl">
          Trusted on the waterline
        </h2>
        <p className="text-mist">{clientTypes.join(", ")}.</p>
      </div>

      <div className="group relative [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <ul
          className="animate-marquee flex w-max gap-16 group-hover:[animation-play-state:paused]"
          style={{ "--marquee-duration": "45s" } as React.CSSProperties}
        >
          {loop.map((name, i) => (
            <li
              key={`${name}-${i}`}
              aria-hidden={i >= clients.length}
              className="font-display text-5xl font-bold whitespace-nowrap text-transparent transition-colors duration-500 [-webkit-text-stroke:1px_color-mix(in_oklab,var(--p-mist)_45%,transparent)] hover:text-foam sm:text-7xl"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
