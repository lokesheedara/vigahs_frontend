import Link from "next/link";
import {
  Anchor,
  ArrowUpRight,
  Cable,
  ClipboardCheck,
  Disc3,
  FlaskConical,
  Weight,
  type LucideIcon,
} from "lucide-react";

import { facts, services } from "@/content/company";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/site/reveal";
import { SpotlightCard } from "@/components/site/spotlight-card";

const ICONS: Record<string, LucideIcon> = {
  "load-testing-services": Weight,
  "supply-and-rental-of-certified-equipment": Anchor,
  "rigging-works": Cable,
  "spooling-works": Disc3,
  "testing-facility": FlaskConical,
  "third-party-mom-certification": ClipboardCheck,
};

// Bento placement per service, so the flagship service gets the large tile.
const LAYOUT = [
  "md:col-span-2 md:row-span-2",
  "md:col-span-2",
  "",
  "",
  "md:col-span-2",
  "md:col-span-2",
];

/** The six services as a bento, led by load testing at full scale. */
export function ServicesBento() {
  const [lead, ...rest] = services;
  const LeadIcon = ICONS[lead.slug];

  return (
    <section className="relative mx-auto max-w-7xl px-6 py-28 sm:py-36">
      <Reveal className="mb-14 grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
        <h2 className="text-4xl sm:text-5xl lg:text-6xl">Six ways we keep a lift honest</h2>
        <p className="max-w-md text-lg leading-relaxed text-mist">
          From proving a lifeboat davit to spooling a kilometre of wire rope, every job leaves the
          yard tested, documented and certified.
        </p>
      </Reveal>

      <div className="grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-4">
        <Link href={`/services/${lead.slug}`} className={cn("group block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea", LAYOUT[0])}>
          <SpotlightCard tint="bronze" className="flex h-full flex-col justify-between p-8 sm:p-10">
            <div className="flex items-start justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-bronze/15 text-bronze ring-1 ring-bronze/30">
                <LeadIcon className="size-6" aria-hidden />
              </span>
              <ArrowUpRight className="size-6 text-mist transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-bronze" aria-hidden />
            </div>
            <div>
              <p
                aria-hidden
                className="bg-gradient-to-b from-bronze to-bronze-deep/40 bg-clip-text font-display text-[clamp(3.25rem,6.4vw,6.75rem)] leading-[0.9] font-bold tracking-tight text-transparent"
              >
                {facts.maxLoadTestingCapacityTons.toLocaleString("en-SG")}
                <span className="ml-2 text-[0.4em]">t</span>
              </p>
              <h3 className="mt-6 text-2xl sm:text-3xl">{lead.title}</h3>
              <p className="mt-3 max-w-lg leading-relaxed text-mist">
                {lead.summary} Load-test capacity up to {facts.maxLoadTestingCapacityTons.toLocaleString("en-SG")} tons.
              </p>
            </div>
          </SpotlightCard>
        </Link>

        {rest.map((service, i) => {
          const Icon = ICONS[service.slug] ?? Weight;
          return (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className={cn("group block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea", LAYOUT[i + 1])}
            >
              <SpotlightCard className="flex h-full flex-col justify-between gap-8 p-7">
                <div className="flex items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-sea/10 text-sea ring-1 ring-sea/25">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <ArrowUpRight className="size-5 text-mist transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-sea" aria-hidden />
                </div>
                <div>
                  <h3 className="font-body text-xl font-semibold tracking-tight">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{service.summary}</p>
                </div>
              </SpotlightCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
