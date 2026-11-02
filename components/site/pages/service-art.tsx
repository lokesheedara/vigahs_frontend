"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Stroke-only line illustrations, one per service, on a 240 x 240 grid.
 * Each entry is a list of path strings that draw in sequence.
 */
const ART: Record<string, string[]> = {
  // Hook and cable lowering a proof load, with a load-cell dial.
  "load-testing-services": [
    "M120 14 V66",
    "M112 74 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0",
    "M114 80 L72 160",
    "M126 80 L168 160",
    "M56 160 H184 V214 H56 Z",
    "M80 188 H160",
    "M196 36 a22 22 0 1 0 -44 0 a22 22 0 1 0 44 0",
    "M174 36 L186 24",
  ],
  // A bow shackle with its pin, and the link it connects to.
  "supply-and-rental-of-certified-equipment": [
    "M60 52 H180",
    "M60 42 V62",
    "M180 42 V62",
    "M80 52 V128 A40 40 0 0 0 160 128 V52",
    "M100 52 V128 A20 20 0 0 0 140 128 V52",
    "M90 196 a30 16 0 1 0 60 0 a30 16 0 1 0 -60 0",
  ],
  // Spreader beam on slings under a hook, carrying a load.
  "rigging-works": [
    "M112 30 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0",
    "M120 38 V120",
    "M117 37 L48 120",
    "M123 37 L192 120",
    "M36 120 H204",
    "M56 120 L76 184",
    "M184 120 L164 184",
    "M68 184 H172 V220 H68 Z",
  ],
  // A rope drum between flanges, with the rope tail running off.
  "spooling-works": [
    "M48 44 H64 V196 H48 Z",
    "M176 44 H192 V196 H176 Z",
    "M64 64 H176",
    "M64 80 H176",
    "M64 96 H176",
    "M64 112 H176",
    "M64 128 H176",
    "M64 144 H176",
    "M176 144 C226 144 226 214 160 214 H70",
  ],
  // A reaction frame with a hydraulic ram pressing a test piece.
  "testing-facility": [
    "M24 210 H216",
    "M52 210 V70",
    "M188 210 V70",
    "M40 70 H200 V84 H40 Z",
    "M104 84 H136 V132 H104 Z",
    "M120 132 V160",
    "M92 160 H148 V168 H92 Z",
    "M64 184 H176 V196 H64 Z",
    "M140 40 a20 20 0 1 0 -40 0 a20 20 0 1 0 40 0",
    "M120 40 L132 30",
  ],
  // A certificate with text lines and a ribbon seal.
  "third-party-mom-certification": [
    "M52 24 H180 V210 H52 Z",
    "M76 56 H156",
    "M76 76 H156",
    "M76 96 H124",
    "M76 116 H156",
    "M172 164 a26 26 0 1 0 -52 0 a26 26 0 1 0 52 0",
    "M164 164 a18 18 0 1 0 -36 0 a18 18 0 1 0 36 0",
    "M136 164 l8 8 l14 -16",
    "M132 186 L126 226 L146 214 L166 226 L160 186",
  ],
};

const FALLBACK = ART["load-testing-services"];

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
