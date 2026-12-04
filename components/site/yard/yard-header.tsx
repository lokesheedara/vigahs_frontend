"use client";

import { Info } from "lucide-react";
import { company } from "@/content/company";
import { YARD_SAMPLE_NOTE, machineStatuses } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import { statusMeta } from "./status";
import { formatSgDate, formatSgTime, useEpochSeconds, useYard } from "./yard-provider";

/** Pulsing "Live" badge with the Singapore clock. */
export function LiveClock({ className }: { className?: string }) {
  const now = useEpochSeconds();
  return (
    <p className={cn("inline-flex items-center gap-3 rounded-full border border-white/[0.08] bg-abyss-deep/60 py-1.5 pl-3 pr-4 text-sm backdrop-blur-md", className)}>
      <span className="inline-flex items-center gap-2 font-medium text-ok">
        <span className="live-dot inline-block size-2 rounded-full bg-ok" aria-hidden />
        Live
      </span>
      <span className="h-4 w-px bg-white/10" aria-hidden />
      <span className="text-mist">
        Singapore{" "}
        <time className="tabular-nums text-foam" suppressHydrationWarning>
          {now === null ? "--:--:--" : formatSgTime(now)}
        </time>
        <span className="hidden sm:inline">{now === null ? "" : `, ${formatSgDate(now)}`}</span>
      </span>
    </p>
  );
}

/** Note that the dashboard shows sample data. */
export function SampleNote({ className }: { className?: string }) {
  return (
    <p className={cn("inline-flex items-start gap-2 text-xs text-mist", className)}>
      <Info className="mt-px size-3.5 shrink-0 text-sea" aria-hidden />
      {YARD_SAMPLE_NOTE}
    </p>
  );
}

/** Status chips that filter the equipment on the map and in the list. */
export function StatusFilter() {
  const { machines, filter, toggleStatus, clearFilter } = useYard();
  return (
    <div role="group" aria-label="Filter equipment by status" className="flex flex-wrap gap-2 lg:max-w-xl lg:justify-end">
      <button
        type="button"
        aria-pressed={filter.length === 0}
        onClick={clearFilter}
        className={cn(
          "rounded-full px-3.5 py-1.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sea",
          filter.length === 0 ? "bg-foam text-abyss-deep" : "bg-white/[0.05] text-mist ring-1 ring-white/10 hover:text-foam"
        )}
      >
        All <span className="tabular-nums">{machines.length}</span>
      </button>
      {machineStatuses.map((s) => {
        const meta = statusMeta[s];
        const Icon = meta.icon;
        const on = filter.includes(s);
        const n = machines.filter((m) => m.status === s).length;
        return (
          <button
            key={s}
            type="button"
            aria-pressed={on}
            onClick={() => toggleStatus(s)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm ring-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sea",
              on ? "bg-white/[0.1] text-foam ring-white/25" : "bg-white/[0.03] text-mist ring-white/10 hover:text-foam"
            )}
          >
            <Icon className={cn("size-3.5", meta.text)} aria-hidden />
            {meta.label}
            <span className="tabular-nums text-mist">{n}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Page header: title, live clock, sample note and status filter. */
export function YardHeader() {
  return (
    <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <LiveClock />
        <h1 className="mt-6 text-4xl font-bold leading-none tracking-tight text-foam sm:text-6xl">The yard, right now</h1>
        <p className="mt-5 text-base text-mist sm:text-lg">
          The engine test bench, machine shop and turbo shop at {company.address.line1}, with the vessels whose machinery we are overhauling and every job as it closes.
        </p>
        <SampleNote className="mt-4" />
      </div>
      <StatusFilter />
    </header>
  );
}
