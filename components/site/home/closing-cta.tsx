import Link from "next/link";
import { Phone } from "lucide-react";

import { company } from "@/content/company";
import { Reveal } from "@/components/site/reveal";

/** Last word on the home page: one clear request, and the phone for urgent jobs. */
export function ClosingCta() {
  const phone = company.phones[0];

  return (
    <section className="relative px-6 pb-28">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-hull px-8 py-20 sm:px-16 sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-1/2 -right-1/4 size-[46rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--p-bronze)_28%,transparent),transparent_60%)] blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-1/2 -left-1/4 size-[40rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--p-sea)_20%,transparent),transparent_60%)] blur-2xl"
        />
        <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl">Machinery that needs opening up?</h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
              Tell us the vessel, the machinery and what it is doing. We will quote for free and can
              have mechanics on board around the clock for breakdowns.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Link
              href="/contact"
              className="rounded-full bg-bronze px-7 py-4 text-center font-semibold text-on-bronze shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_16px_40px_-12px_color-mix(in_oklab,var(--p-bronze)_70%,transparent)] transition hover:bg-[color-mix(in_oklab,var(--p-bronze)_88%,white)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea"
            >
              Request a service
            </Link>
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="flex items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-4 font-medium text-foam transition hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea"
            >
              <Phone className="size-4" aria-hidden />
              Call the yard <span className="tabular-nums text-mist">{phone}</span>
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
