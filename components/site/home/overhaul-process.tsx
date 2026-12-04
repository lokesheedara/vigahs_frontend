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
    title: "Survey and plan",
    body: "We go on board, read the running hours and the crew's log, check the maker's schedule and plan the job around the ship's port stay: spares, tools and crew.",
  },
  {
    title: "Open up and measure",
    body: "The machinery is opened and cleaned, and every wearing part is measured against the maker's limits: liners, bearings, clearances, deflections and alignment.",
  },
  {
    title: "Recondition and rebuild",
    body: "Worn parts are reconditioned in our Tuas workshop or renewed, then the unit is rebuilt to the maker's clearances and torques, with every reading recorded.",
  },
  {
    title: "Run in and hand over",
    body: "The machinery is run in under the crew's eyes, temperatures and pressures logged, and you get a report of what was found, what was done and what to watch.",
  },
];

/** Run-in speed the gauge climbs to, as a share of rated speed. */
const RUN_IN_PERCENT = 100;
/** Normal sea-going speed, marked on the gauge (illustrative). */
const SERVICE_PERCENT = 85;

/**
 * How an overhaul runs, told as you scroll: the steps sit on the right while a
 * pinned gauge on the left climbs to rated speed, the way an engine is brought
 * up in steps on its run-in after the work is done.
 */
export function OverhaulProcess() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 70%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const fill = useTransform(progress, [0, 1], ["0%", "100%"]);
  const [scrolledPercent, setPercent] = useState(0);
  const [scrolledStep, setActive] = useState(0);
  // Reduced motion shows the finished run-in rather than a scroll-driven one.
  const percent = reduce ? RUN_IN_PERCENT : scrolledPercent;
  const active = reduce ? STEPS.length - 1 : scrolledStep;

  useMotionValueEvent(progress, "change", (v) => {
    if (reduce) return;
    const clamped = Math.min(1, Math.max(0, v));
    setPercent(Math.round(clamped * RUN_IN_PERCENT));
    setActive(Math.min(STEPS.length - 1, Math.floor(clamped * STEPS.length)));
  });

  return (
    <section ref={ref} className="relative border-y border-white/[0.06] bg-abyss-deep">
      <div className="blueprint-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-16 px-6 py-28 sm:py-36 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="text-4xl sm:text-5xl">How an overhaul runs</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-mist">
            Four stages, the same on a fuel pump or a six-cylinder main engine.
          </p>

          <div className="mt-12 flex items-end gap-6">
            <div
              className="relative h-56 w-16 overflow-hidden rounded-2xl border border-white/10 bg-hull/60"
              role="img"
              aria-label={`Illustrative run-in gauge at ${percent}% of rated speed`}
            >
              <motion.div
                style={{ height: reduce ? "100%" : fill }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sea/80 to-sea/20"
              />
              {/* Service speed mark. */}
              <div className="absolute inset-x-0 border-t border-dashed border-bronze" style={{ bottom: `${(SERVICE_PERCENT / RUN_IN_PERCENT) * 100}%` }} />
            </div>
            <div>
              <p className="font-display text-6xl font-bold tabular-nums sm:text-7xl">
                {percent}
                <span className="text-3xl text-mist">%</span>
              </p>
              <p className="mt-2 text-sm text-mist">
                of rated speed on the run-in
                <span className="ml-3 inline-flex items-center gap-1.5 text-bronze">
                  <span className="inline-block h-px w-4 border-t border-dashed border-bronze" />
                  Service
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
