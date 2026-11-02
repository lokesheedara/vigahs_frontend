import { CircleCheck, CircleX, FileCheck2, FileClock, FileX2 } from "lucide-react";
import { loadTests } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import { formatNumber } from "./status";

const certMeta = {
  issued: { icon: FileCheck2, label: "Issued", tone: "text-foam" },
  pending: { icon: FileClock, label: "Pending", tone: "text-mist" },
  withheld: { icon: FileX2, label: "Withheld", tone: "text-mist" },
} as const;

const tonnes = (v: number) => `${formatNumber(v, Number.isInteger(v) ? 0 : 1)} t`;

/** The last twelve load tests with proof load, SWL, result and certificate. */
export function TestLog() {
  const passed = loadTests.filter((t) => t.result === "pass").length;
  return (
    <div>
      <p className="mb-4 text-sm text-mist">
        <span className="tabular-nums text-foam">{passed}</span> of <span className="tabular-nums text-foam">{loadTests.length}</span> passed
        today. Failed items are tagged out and stay off hire until repaired and retested.
      </p>
      <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6" tabIndex={0} aria-label="Load-test log, scrolls sideways on small screens">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="text-xs text-mist">
            <tr className="border-b border-white/[0.06]">
              <th scope="col" className="py-2 pr-4 font-normal">Time</th>
              <th scope="col" className="py-2 pr-4 font-normal">Item</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">SWL</th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">Proof load</th>
              <th scope="col" className="py-2 pr-4 font-normal">Result</th>
              <th scope="col" className="py-2 font-normal">Certificate</th>
            </tr>
          </thead>
          <tbody>
            {loadTests.map((t) => {
              const cert = certMeta[t.certificate];
              const CertIcon = cert.icon;
              const pass = t.result === "pass";
              return (
                <tr key={t.cert} className={cn("border-b border-white/[0.04] last:border-0", !pass && "bg-alarm/[0.06]")}>
                  <td className="whitespace-nowrap py-3 pr-4 tabular-nums text-mist">{t.time}</td>
                  <td className="py-3 pr-4">
                    <span className="text-foam">{t.item}</span>
                    {t.remark ? <span className="block text-xs text-mist">{t.remark}</span> : null}
                  </td>
                  <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums text-mist">{tonnes(t.swl)}</td>
                  <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums text-foam">{tonnes(t.proof)}</td>
                  <td className="whitespace-nowrap py-3 pr-4">
                    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", pass ? "text-ok" : "text-alarm")}>
                      {pass ? <CircleCheck className="size-3.5" aria-hidden /> : <CircleX className="size-3.5" aria-hidden />}
                      {pass ? "Pass" : "Fail"}
                    </span>
                  </td>
                  <td className={cn("whitespace-nowrap py-3", cert.tone)}>
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <CertIcon className="size-3.5" aria-hidden />
                      {cert.label}
                      <span className="tabular-nums text-mist">{t.cert}</span>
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
