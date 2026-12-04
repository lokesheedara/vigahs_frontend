import { CircleAlert, CircleCheck, FileText } from "lucide-react";
import { services } from "@/content/company";
import { jobLog, type ServiceSlug } from "@/content/yard-data";
import { cn } from "@/lib/utils";

const serviceTitle = Object.fromEntries(services.map((s) => [s.slug, s.title])) as Record<ServiceSlug, string>;

/** The last twelve jobs closed, with the machinery, service, hours and service report. */
export function JobLog() {
  const clean = jobLog.filter((j) => j.result === "completed").length;
  return (
    <div>
      <p className="mb-4 text-sm text-mist">
        <span className="tabular-nums text-foam">{clean}</span> of <span className="tabular-nums text-foam">{jobLog.length}</span> closed
        with no follow-up. Follow-ups are agreed with the chief engineer and booked as new work orders.
      </p>
      <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6" tabIndex={0} aria-label="Job log, scrolls sideways on small screens">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="text-xs text-mist">
            <tr className="border-b border-white/[0.06]">
              <th scope="col" className="py-2 pr-4 font-normal">Closed</th>
              <th scope="col" className="py-2 pr-4 font-normal">Machinery</th>
              <th scope="col" className="py-2 pr-4 font-normal">Service</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">Hours</th>
              <th scope="col" className="py-2 pr-4 font-normal">Result</th>
              <th scope="col" className="py-2 font-normal">Report</th>
            </tr>
          </thead>
          <tbody>
            {jobLog.map((j) => {
              const done = j.result === "completed";
              return (
                <tr key={j.report} className={cn("border-b border-white/[0.04] last:border-0", !done && "bg-bronze/[0.06]")}>
                  <td className="whitespace-nowrap py-3 pr-4 tabular-nums text-mist">{j.closed}</td>
                  <td className="py-3 pr-4">
                    <span className="text-foam">{j.machinery}</span>
                    <span className="text-mist">, {j.vessel}</span>
                    {j.remark ? <span className="block text-xs text-mist">{j.remark}</span> : null}
                  </td>
                  <td className="py-3 pr-4 text-mist">{serviceTitle[j.service]}</td>
                  <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums text-foam">{j.hours} h</td>
                  <td className="whitespace-nowrap py-3 pr-4">
                    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", done ? "text-ok" : "text-bronze")}>
                      {done ? <CircleCheck className="size-3.5" aria-hidden /> : <CircleAlert className="size-3.5" aria-hidden />}
                      {done ? "Completed" : "Follow-up"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3 text-mist">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <FileText className="size-3.5" aria-hidden />
                      <span className="tabular-nums">{j.report}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
