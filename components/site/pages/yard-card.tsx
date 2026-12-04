"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=52+Tuas+Crescent+Singapore+638731";

/** Stylised location card: a quay, a few blocks and a pin. Not a real map. */
export function YardCard({ address }: { address: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-hull/60 backdrop-blur-sm">
      <svg
        viewBox="0 0 600 300"
        role="img"
        aria-label={`Sketch of the yard location at ${address}`}
        className="block h-auto w-full bg-abyss-deep/70"
      >
        {/* water */}
        <g className="stroke-steel" strokeWidth={1.5} fill="none" strokeLinecap="round">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M0 ${215 + i * 18} q37 -9 75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0 t75 0`} opacity={0.9 - i * 0.14} />
          ))}
        </g>
        {/* land and quay edge */}
        <path d="M0 0 H600 V200 H0 Z" className="fill-hull" />
        <path d="M0 200 H600" className="stroke-sea" strokeWidth={2} opacity={0.6} />
        {/* roads */}
        <g className="stroke-steel" strokeWidth={10} strokeLinecap="round">
          <path d="M0 150 H600" />
          <path d="M120 0 V200" />
          <path d="M440 0 V200" />
        </g>
        <g className="stroke-hull-raised" strokeWidth={1.5} strokeDasharray="8 10">
          <path d="M0 150 H600" />
        </g>
        {/* blocks */}
        <g className="fill-hull-raised stroke-steel" strokeWidth={1.5}>
          <rect x="145" y="30" width="110" height="95" rx="6" />
          <rect x="275" y="30" width="140" height="95" rx="6" />
          <rect x="465" y="30" width="110" height="95" rx="6" />
          <rect x="20" y="30" width="80" height="95" rx="6" />
          <rect x="145" y="172" width="270" height="20" rx="4" />
        </g>
        {/* pin */}
        {!reduce && (
          <motion.circle
            cx={345}
            cy={78}
            r={12}
            fill="none"
            className="stroke-bronze"
            strokeWidth={2}
            initial={{ r: 12, opacity: 0.7 }}
            animate={{ r: [12, 42], opacity: [0.7, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <path d="M345 100 C333 82 328 74 328 66 a17 17 0 0 1 34 0 c0 8 -5 16 -17 34 z" className="fill-bronze" />
        <circle cx={345} cy={66} r={6} className="fill-abyss" />
      </svg>
      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-body text-lg font-semibold tracking-normal text-foam">{address}</h3>
          <p className="mt-1 text-sm text-mist">Stylised sketch, not to scale.</p>
        </div>
        <a
          href={MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-white/15 px-5 font-medium text-foam transition-colors hover:border-sea/60 hover:text-sea focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea"
        >
          Open in Google Maps
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
