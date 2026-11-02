"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import { featuredTest } from "@/content/yard-data";
import { StatusBreakdown } from "./fleet-panel";
import { LoadCellReadout, LoadTrace } from "./load-cell-panel";
import { LiveClock, SampleNote } from "./yard-header";
import { YardMap } from "./yard-map";
import { YardProvider } from "./yard-provider";

/**
 * Home-page slice of the live yard: the isometric map beside the 1,500 t load
 * cell readout, with a link to the full dashboard at /yard.
 */
export function YardPreview() {
  return (
    <YardProvider>
      <section aria-labelledby="yard-preview-title" className="relative overflow-hidden py-24 sm:py-32">
        <div aria-hidden className="caustics pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <LiveClock />
              <h2 id="yard-preview-title" className="mt-6 text-4xl font-bold leading-none tracking-tight text-foam sm:text-5xl">
                Our yard, live
              </h2>
              <p className="mt-4 text-mist sm:text-lg">
                Watch the load cells, water bags and spoolers at Tuas as they work, and every test as it is logged.
              </p>
            </div>
            <Link
              href="/yard"
              className="group inline-flex items-center gap-2 self-start rounded-full px-1 py-2 font-medium text-sea underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea md:self-auto"
            >
              Open the live yard
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-4 lg:grid-cols-12">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[radial-gradient(120%_80%_at_70%_0%,color-mix(in_oklab,var(--p-sea)_10%,transparent),transparent_60%),linear-gradient(180deg,color-mix(in_oklab,var(--p-hull)_60%,transparent),color-mix(in_oklab,var(--p-abyss-deep)_80%,transparent))] p-4 sm:p-6 lg:col-span-7">
              <YardMap compact />
              <StatusBreakdown className="mt-4" />
            </div>

            <div className="flex flex-col gap-4 rounded-[1.75rem] border border-white/[0.08] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--p-hull-raised)_72%,transparent),color-mix(in_oklab,var(--p-hull)_50%,transparent))] p-5 backdrop-blur-md sm:p-6 lg:col-span-5">
              <p className="text-sm font-semibold text-foam">Load cell {featuredTest.machineId}</p>
              <LoadCellReadout compact />
              <LoadTrace className="mt-auto" />
            </div>
          </div>

          <SampleNote className="mt-4" />
        </div>
      </section>
    </YardProvider>
  );
}
