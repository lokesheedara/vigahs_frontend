"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Survey the lift",
    body: "We inspect the equipment, confirm its safe working load and the rules it must meet, then plan the test: weights, rigging and exclusion zone.",
  },
  {
    title: "Rig and instrument",
    body: "Crews rig certified test weights or water bags and fit calibrated load cells with live digital monitoring, on site so the asset stays put.",
  },
  {
    title: "Apply the proof load",
    body: "Load is raised in controlled stages to the proof load, held, and watched for deflection, slip or distress, then lowered and re-inspected.",
  },
  {
    title: "Report and certify",
    body: "You get a report with load data, inspection results, photographs and calibration certificates, ready for MOM and WSH compliance.",
  },
];

/** Proof load as a share of SWL that the gauge climbs to (an illustrative 125%). */
const PROOF_PERCENT = 125;

/**
 * How a load test runs, told as you scroll: the steps sit on the right while a
 * pinned gauge on the left climbs from zero to the proof load, the way a load
 * cell does during a real test.
 */
export function LoadTestProcess() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 70%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const fill = useTransform(progress, [0, 1], ["0%", "100%"]);
  const [scrolledPercent, setPercent] = useState(0);
  const [scrolledStep, setActive] = useState(0);
  // Reduced motion shows the finished test rather than a scroll-driven one.
  const percent = reduce ? PROOF_PERCENT : scrolledPercent;
  const active = reduce ? STEPS.length - 1 : scrolledStep;

  useMotionValueEvent(progress, "change", (v) => {
    if (reduce) return;
    const clamped = Math.min(1, Math.max(0, v));
    setPercent(Math.round(clamped * PROOF_PERCENT));
    setActive(Math.min(STEPS.length - 1, Math.floor(clamped * STEPS.length)));
  });

  return (
    <section ref={ref} className="relative border-y border-white/[0.06] bg-abyss-deep">
      <div className="blueprint-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-16 px-6 py-28 sm:py-36 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="text-4xl sm:text-5xl">How a load test runs</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-mist">
            Four stages, the same on a shackle or a 1,500-ton spreader beam.
          </p>

          <div className="mt-12 flex items-end gap-6">
            <div
              className="relative h-56 w-16 overflow-hidden rounded-2xl border border-white/10 bg-hull/60"
              role="img"
              aria-label={`Illustrative proof load gauge at ${percent}% of safe working load`}
            >
              <motion.div
                style={{ height: reduce ? "100%" : fill }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sea/80 to-sea/20"
              />
              {/* SWL mark at 100 of 125 */}
              <div className="absolute inset-x-0 border-t border-dashed border-bronze" style={{ bottom: `${(100 / PROOF_PERCENT) * 100}%` }} />
            </div>
            <div>
              <p className="font-display text-6xl font-bold tabular-nums sm:text-7xl">
                {percent}
                <span className="text-3xl text-mist">%</span>
              </p>
              <p className="mt-2 text-sm text-mist">
                of safe working load
                <span className="ml-3 inline-flex items-center gap-1.5 text-bronze">
                  <span className="inline-block h-px w-4 border-t border-dashed border-bronze" />
                  SWL
                </span>
              </p>
            </div>
          </div>
        </div>

        <ol className="relative space-y-6">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={cn(
                "relative rounded-3xl border p-8 transition-all duration-700",
                i <= active
                  ? "border-sea/30 bg-hull/70 opacity-100"
                  : "border-white/[0.06] bg-hull/20 opacity-45"
              )}
            >
              <div className="flex items-baseline gap-5">
                <span
                  className={cn(
                    "font-display text-sm tabular-nums transition-colors",
                    i <= active ? "text-sea" : "text-mist"
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-2xl">{step.title}</h3>
                  <p className="mt-3 max-w-prose leading-relaxed text-mist">{step.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
