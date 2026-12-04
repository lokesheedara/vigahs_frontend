"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";

import { company, facts } from "@/content/company";
import { cn } from "@/lib/utils";

const EngineScene = dynamic(
  () => import("@/components/site/three/engine-scene").then((m) => m.EngineScene),
  { ssr: false, loading: () => null },
);

/** Keeps the page alive if WebGL is missing or the scene throws. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** CSS-only stand-in: bronze glow with a faint inline-six silhouette. */
function EngineGlow({ hidden }: { hidden: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 transition-opacity duration-[1400ms] ease-out",
        hidden && "opacity-0",
      )}
    >
      <div className="absolute top-[30%] left-1/2 size-[min(78vw,26rem)] -translate-x-1/2 -translate-y-1/2 md:top-1/2 md:left-[68%] md:size-[34rem]">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--p-bronze)_42%,transparent),color-mix(in_oklab,var(--p-bronze-deep)_14%,transparent)_45%,transparent_70%)] blur-2xl" />
        {/* Six heads over a block and crankcase. */}
        <div className="absolute inset-x-[16%] top-[34%] grid h-[9%] grid-cols-6 gap-[2%]">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="rounded-md bg-[color-mix(in_oklab,var(--p-bronze)_40%,transparent)]" />
          ))}
        </div>
        <div className="absolute inset-x-[14%] top-[45%] h-[24%] rounded-xl bg-[linear-gradient(180deg,color-mix(in_oklab,var(--p-steel)_80%,var(--p-mist)),color-mix(in_oklab,var(--p-steel)_70%,transparent))] opacity-70" />
      </div>
    </div>
  );
}

const chips = [
  { value: `Since ${facts.foundedYear}`, label: "in engine rooms" },
  { value: "24/7", label: "breakdown crews" },
  { value: `${company.presence.length}`, label: "countries served" },
];

/**
 * Home hero. A 180vh section with a sticky stage: a marine diesel ticks over
 * above an engine-room deck, and scrolling runs it up and opens it into an
 * exploded view (heads lifted, crankcase doors off) while the headline gives way.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [compact, setCompact] = useState(false);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const copyOpacity = useTransform(scrollYProgress, [0, 0.42], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.42], [0, -90]);
  const copyBlur = useTransform(scrollYProgress, [0.1, 0.42], ["blur(0px)", "blur(8px)"]);
  const chipsOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const captionOpacity = useTransform(scrollYProgress, [0.55, 0.8], [0, 1]);
  const captionY = useTransform(scrollYProgress, [0.55, 0.8], [30, 0]);

  // Pause the WebGL loop entirely once the hero leaves the viewport.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "100px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);

  return (
    <section ref={section} aria-labelledby="hero-title" className="relative h-[180vh] bg-abyss">
      <div className="caustics sticky top-0 h-svh min-h-[600px] overflow-hidden">
        {/* Depth: a cold wash from above, warm spill where the engine sits. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_70%_40%,color-mix(in_oklab,var(--p-hull-raised)_90%,transparent),transparent_70%),linear-gradient(to_bottom,var(--p-abyss-deep),var(--p-abyss)_55%,var(--p-abyss))]"
        />

        <EngineGlow hidden={ready && !failed} />

        <div aria-hidden className="absolute inset-0">
          {!failed && (
            <SceneBoundary onError={onError}>
              <EngineScene
                progress={scrollYProgress}
                active={inView}
                reducedMotion={reduce}
                compact={compact}
                onReady={onReady}
              />
            </SceneBoundary>
          )}
        </div>

        {/* Legibility scrims: left on desktop, bottom on phones. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-abyss via-abyss/75 via-45% to-transparent to-75% md:bg-linear-to-r md:from-abyss/85 md:via-abyss/40 md:via-40% md:to-transparent md:to-65%"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-abyss to-transparent" />

        <motion.div
          style={{ opacity: copyOpacity, y: reduce ? 0 : copyY, filter: reduce ? undefined : copyBlur }}
          className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pt-24 pb-36 sm:px-6 md:justify-center md:pb-24 lg:px-8"
        >
          <div className="max-w-[46rem]">
            <h1
              id="hero-title"
              className="text-[1.8rem] leading-[1.02] tracking-tight text-foam sm:text-5xl lg:text-[4.25rem]"
            >
              Engine rooms, kept running.
            </h1>
            <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-mist sm:mt-7 sm:text-lg">
              Overhaul and repair of main and auxiliary engines, turbochargers, pumps, gearboxes and
              deck machinery for ships and offshore vessels, on board or at our workshop in Tuas.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-full bg-bronze px-7 font-semibold text-on-bronze shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_18px_44px_-14px_color-mix(in_oklab,var(--p-bronze)_75%,transparent)] transition hover:bg-[color-mix(in_oklab,var(--p-bronze)_88%,white)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea"
              >
                Request a service
              </Link>
              <Link
                href="/yard"
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-6 font-medium text-foam backdrop-blur-md transition hover:border-white/20 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea"
              >
                <span aria-hidden className="live-dot size-2 rounded-full bg-ok" />
                See the live yard
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Quiet fact strip. */}
        <motion.ul
          style={{ opacity: chipsOpacity }}
          className="absolute inset-x-0 bottom-5 z-10 mx-auto grid max-w-7xl grid-cols-3 gap-2 px-4 sm:bottom-8 sm:flex sm:gap-3 sm:px-6 lg:px-8"
        >
          {chips.map((chip) => (
            <li
              key={chip.label}
              className="rounded-xl border border-white/[0.08] bg-hull/40 px-3 py-2 backdrop-blur-md sm:rounded-2xl sm:px-4 sm:py-2.5"
            >
              <span className="block text-sm font-semibold text-foam tabular-nums sm:inline sm:text-[15px]">
                {chip.value}
              </span>
              <span className="block text-[11px] leading-tight text-mist sm:ml-2 sm:inline sm:text-[13px]">
                {chip.label}
              </span>
            </li>
          ))}
        </motion.ul>

        {/* Appears as the engine opens up. */}
        <motion.p
          style={{ opacity: captionOpacity, y: reduce ? 0 : captionY }}
          className="pointer-events-none absolute inset-x-0 bottom-16 z-10 mx-auto max-w-7xl px-4 font-display text-xl leading-tight text-foam/90 sm:bottom-20 sm:px-6 sm:text-3xl lg:px-8"
        >
          Inside the hull, down to the last bolt.
          <span className="mt-2 block font-body text-sm font-normal tracking-normal text-mist sm:text-base">
            Engine-room machinery opened up, inspected and put back to work.
          </span>
        </motion.p>

        <motion.div
          aria-hidden
          style={{ opacity: chipsOpacity }}
          className="absolute right-8 bottom-9 z-10 hidden items-center gap-3 text-[13px] text-mist md:flex"
        >
          Scroll
          <span className="relative block h-10 w-px overflow-hidden bg-white/15">
            <span
              className={cn(
                "absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-transparent to-bronze",
                !reduce && "animate-[hero-scroll_2.2s_ease-in-out_infinite]",
              )}
            />
          </span>
          <ArrowDown className="size-3.5" />
        </motion.div>
      </div>

      <style>{`
        @keyframes hero-scroll {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200%); }
        }
      `}</style>
    </section>
  );
}

export default Hero;
