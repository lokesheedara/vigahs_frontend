import type { Metadata } from "next";
import Link from "next/link";
import { CrewOnShift } from "@/components/site/yard/crew-panel";
import { ConditionsStrip } from "@/components/site/yard/conditions-strip";
import { FleetList, StatusBreakdown } from "@/components/site/yard/fleet-panel";
import { JobBoard } from "@/components/site/yard/job-board";
import { JobLog } from "@/components/site/yard/job-log";
import { Panel } from "@/components/site/yard/panel";
import { RunInReadout } from "@/components/site/yard/run-in-panel";
import { UtilisationGauges } from "@/components/site/yard/utilisation-gauges";
import { VesselsList } from "@/components/site/yard/vessels-panel";
import { YardHeader } from "@/components/site/yard/yard-header";
import { YardMap } from "@/components/site/yard/yard-map";
import { YardProvider } from "@/components/site/yard/yard-provider";
import { SpotlightCard } from "@/components/site/spotlight-card";
import { featuredRun, jobs, vessels } from "@/content/yard-data";

export const metadata: Metadata = {
  title: "Live yard",
  description:
    "A live view of the Vigahs marine engineering workshop at 52 Tuas Crescent, Singapore: workshop machines, an engine run-in, vessels under repair and jobs closed. Shown with sample data.",
};

export default function YardPage() {
  const openJobs = jobs.filter((j) => j.status !== "complete").length;

  return (
    <YardProvider>
      <div className="relative overflow-hidden">
        <div aria-hidden className="caustics pointer-events-none absolute inset-0" />
        <div aria-hidden className="blueprint-grid pointer-events-none absolute inset-x-0 top-0 h-[60rem]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6">
          <YardHeader />

          <div className="mt-10">
            <ConditionsStrip />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* The memorable moment: the isometric yard. */}
            <section
              aria-labelledby="yard-map-title"
              className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[radial-gradient(120%_80%_at_70%_0%,color-mix(in_oklab,var(--p-sea)_10%,transparent),transparent_60%),linear-gradient(180deg,color-mix(in_oklab,var(--p-hull)_65%,transparent),color-mix(in_oklab,var(--p-abyss-deep)_80%,transparent))] p-4 sm:p-6 lg:col-span-8 lg:row-span-2 lg:flex lg:flex-col"
            >
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 lg:justify-end">
                <h2 id="yard-map-title" className="font-body text-[15px] font-semibold tracking-normal text-foam lg:sr-only">
                  Yard map
                </h2>
                <p className="text-xs text-mist">52 Tuas Crescent, berths 1 to 3 on the quay</p>
              </div>
              <YardMap className="lg:my-auto lg:pt-2" />
            </section>

            <SpotlightCard className="rounded-[1.75rem] p-5 sm:p-6 lg:col-span-4">
              <h2 className="mb-4 font-body text-[15px] font-semibold tracking-normal text-foam">
                Engine run-in, test bench {featuredRun.machineId}
              </h2>
              <RunInReadout />
            </SpotlightCard>

            <Panel title="Utilisation" meta="Average across each service area" className="lg:col-span-4">
              <UtilisationGauges />
            </Panel>

            <Panel title="Equipment" meta="Follows the status filter" className="rounded-[1.5rem] lg:col-span-5">
              <StatusBreakdown className="mb-4" />
              <FleetList />
            </Panel>

            <Panel title="Vessels under repair" meta={`${vessels.length} alongside or nearby`} className="lg:col-span-7">
              <VesselsList />
            </Panel>

            <Panel title="Job board" meta={`${openJobs} open work orders`} className="rounded-[1.5rem] lg:col-span-8">
              <JobBoard />
            </Panel>

            <Panel title="Crew on shift" tone="deep" className="lg:col-span-4">
              <CrewOnShift />
            </Panel>

            <Panel title="Job log" meta="Last 12 jobs closed" tone="deep" className="rounded-[1.75rem] lg:col-span-12">
              <JobLog />
            </Panel>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-white/[0.08] bg-hull/50 p-6 backdrop-blur-md sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foam sm:text-3xl">Machinery due for overhaul?</h2>
              <p className="mt-2 text-mist">Our mechanics work on board or in the Tuas workshop, from a single pump to a full main engine overhaul.</p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-bronze px-5 py-3 font-semibold text-on-bronze shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_8px_24px_-8px_color-mix(in_oklab,var(--p-bronze)_60%,transparent)] transition hover:bg-[color-mix(in_oklab,var(--p-bronze)_88%,white)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foam"
            >
              Request a service
            </Link>
          </div>
        </div>
      </div>
    </YardProvider>
  );
}
