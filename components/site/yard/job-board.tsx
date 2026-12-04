import { CircleCheck, CircleDashed, Gauge, Hourglass, PackageSearch, type LucideIcon } from "lucide-react";
import { jobs, type JobStatus } from "@/content/yard-data";
import { cn } from "@/lib/utils";

const jobMeta: Record<JobStatus, { icon: LucideIcon; tone: string; label: string }> = {
  queued: { icon: CircleDashed, tone: "text-mist", label: "Queued" },
  "in progress": { icon: Hourglass, tone: "text-foam", label: "In progress" },
  "trial run": { icon: Gauge, tone: "text-sea", label: "Trial run" },
  "awaiting parts": { icon: PackageSearch, tone: "text-mist", label: "Awaiting parts" },
  complete: { icon: CircleCheck, tone: "text-ok", label: "Complete" },
};

/** Open work orders in the workshop and on board today. */
export function JobBoard() {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6" tabIndex={0} aria-label="Job board, scrolls sideways on small screens">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="text-xs text-mist">
          <tr className="border-b border-white/[0.06]">
            <th scope="col" className="py-2 pr-4 font-normal">Job</th>
            <th scope="col" className="py-2 pr-4 font-normal">Task</th>
            <th scope="col" className="py-2 pr-4 font-normal">Client</th>
            <th scope="col" className="py-2 pr-4 font-normal">Lead</th>
            <th scope="col" className="py-2 pr-4 font-normal">Due</th>
            <th scope="col" className="py-2 font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((j) => {
            const meta = jobMeta[j.status];
            const Icon = meta.icon;
            return (
              <tr key={j.no} className="border-b border-white/[0.04] last:border-0">
                <td className="whitespace-nowrap py-3 pr-4 tabular-nums text-mist">{j.no}</td>
                <td className="py-3 pr-4 text-foam">{j.task}</td>
                <td className="whitespace-nowrap py-3 pr-4 text-mist">{j.clientType}</td>
                <td className="py-3 pr-4">
                  <span className="grid size-7 place-items-center rounded-full bg-white/[0.06] text-[11px] font-semibold text-foam ring-1 ring-white/10">
                    {j.lead}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-4 tabular-nums text-mist">{j.eta}</td>
                <td className={cn("whitespace-nowrap py-3", meta.tone)}>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                    <Icon className="size-3.5" aria-hidden />
                    {meta.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
