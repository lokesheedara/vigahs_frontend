"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Stroke-only line illustrations, one per service, on a 240 x 240 grid.
 * Each entry is a list of path strings that draw in sequence.
 */
const ART: Record<string, string[]> = {
  // Cylinder liner with piston and rings, the con-rod down to the crank throw.
  "main-engine-overhaul": [
    "M72 12 H168 V28 H72 Z",
    "M84 28 V124",
    "M156 28 V124",
    "M90 64 H150 V104 H90 Z",
    "M90 74 H150",
    "M120 92 L140 172",
    "M168 184 a48 48 0 1 0 -96 0 a48 48 0 1 0 96 0",
    "M120 184 L140 172",
    "M146 172 a6 6 0 1 0 -12 0 a6 6 0 1 0 12 0",
  ],
  // Generator set: engine with its heads, coupled to an alternator.
  "auxiliary-engines-generators": [
    "M12 200 H228",
    "M20 100 H120 V184 H20 Z",
    "M28 80 H112 V100 H28 Z",
    "M44 80 V100",
    "M70 80 V100",
    "M96 80 V100",
    "M120 142 H140",
    "M140 104 H212 V184 H140 Z",
    "M182 120 L166 146 H186 L170 172",
  ],
  // Turbocharger: turbine and compressor housings on one shaft, wheel blades showing.
  "turbocharger-overhaul": [
    "M70 80 V44 H36",
    "M110 120 a40 40 0 1 0 -80 0 a40 40 0 1 0 80 0",
    "M110 120 H126",
    "M214 120 a44 44 0 1 0 -88 0 a44 44 0 1 0 88 0",
    "M170 120 V94",
    "M170 120 L193 133",
    "M170 120 L147 133",
    "M170 76 V32 H204",
  ],
  // Centrifugal pump casing with curved vanes, driven by a motor.
  "pumps-compressors-purifiers": [
    "M116 132 a52 52 0 1 0 -104 0 a52 52 0 1 0 104 0",
    "M64 132 C80 122 86 106 82 92",
    "M64 132 C52 122 38 120 26 126",
    "M64 132 C70 150 62 164 50 172",
    "M64 80 V36 H100",
    "M116 132 H140",
    "M140 100 H220 V164 H140 Z",
    "M160 100 V164",
    "M180 100 V164",
    "M200 100 V164",
  ],
  // Meshing gear pair over a shaft line on its bearings.
  "shafting-gearboxes": [
    "M146 106 a56 56 0 1 0 -112 0 a56 56 0 1 0 112 0",
    "M102 106 a12 12 0 1 0 -24 0 a12 12 0 1 0 24 0",
    "M202 146 a30 30 0 1 0 -60 0 a30 30 0 1 0 60 0",
    "M180 146 a8 8 0 1 0 -16 0 a8 8 0 1 0 16 0",
    "M20 208 H220",
    "M60 196 V220",
    "M180 196 V220",
  ],
  // Mooring winch: drum between flanges, hydraulic motor and its hoses, rope off the drum.
  "deck-machinery-hydraulics": [
    "M28 210 H212",
    "M44 70 V194",
    "M140 70 V194",
    "M44 104 H140",
    "M44 122 H140",
    "M44 140 H140",
    "M44 158 H140",
    "M92 104 L184 24",
    "M150 112 H200 V152 H150 Z",
    "M200 122 C226 122 226 70 200 62",
    "M200 142 C236 142 236 56 194 46",
  ],
};

const FALLBACK = ART["main-engine-overhaul"];

interface ServiceArtProps {
  slug: string;
  className?: string;
}

/** Draws the illustration for a service; swapping `slug` redraws it. */
export function ServiceArt({ slug, className }: ServiceArtProps) {
  const reduce = useReducedMotion();
  const paths = ART[slug] ?? FALLBACK;

  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("text-sea", className)}
    >
      <AnimatePresence mode="wait">
        <motion.g
          key={slug}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {paths.map((d, i) => (
            <motion.path
              key={d}
              d={d}
              initial={reduce ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: i * 0.06, ease: "easeOut" }}
            />
          ))}
        </motion.g>
      </AnimatePresence>
    </svg>
  );
}
