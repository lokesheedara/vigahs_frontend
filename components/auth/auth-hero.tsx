"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Ship, Radar, Globe2, Anchor } from "lucide-react";

import logo from "@/public/logo.png";

const FEATURES = [
  {
    icon: Radar,
    title: "Live fleet visibility",
    desc: "Track every vessel, voyage and heading in real time.",
  },
  {
    icon: Globe2,
    title: "Port & route intelligence",
    desc: "ETAs, berth windows and cargo status across the map.",
  },
  {
    icon: Anchor,
    title: "One bridge, every company",
    desc: "Operate all your shipping entities from a single deck.",
  },
];

/**
 * AuthHero — the branded, animated maritime scene that fills the whole auth
 * viewport. The login card floats on top of it (see the auth layout).
 *
 * Renders a full-bleed "command bridge" backdrop (chart grid + a complete radar
 * sweep in the top-right + a charted shipping route) with the company lockup,
 * headline and capability highlights aligned to the left. The copy is hidden
 * below `lg`, where the floating card takes over the full width.
 */
export function AuthHero() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Decorative scene — spans the full viewport */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 auth-grid" />

        {/* Radar disc — sits in the open gap between the copy and the card so
            the full circle is always visible (never behind the card). Shown on
            wide screens where there is room; hidden below xl. */}
        <div className="absolute left-1/2 top-1/2 hidden h-[16rem] w-[16rem] -translate-x-1/2 -translate-y-1/2 min-[1280px]:left-[52%] min-[1280px]:block min-[1400px]:left-1/2 min-[1400px]:top-[41%] min-[1400px]:h-[22rem] min-[1400px]:w-[22rem] min-[1800px]:left-[46%] min-[1800px]:top-[37%] min-[1800px]:h-[31rem] min-[1800px]:w-[31rem]">
          {/* Ambient glow behind the disc */}
          <div className="absolute -inset-10 rounded-full bg-sky-500/10 blur-3xl" />

          {/* Sweep afterglow + leading line + crosshair, clipped to the circle */}
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-sky-400/10" />
            <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-sky-400/10" />
            <div className="auth-radar absolute inset-0" />
            {/* Rotor carrying the crisp leading sweep line */}
            <div className="auth-radar-rotor absolute inset-0">
              <div className="absolute bottom-1/2 left-1/2 h-1/2 w-[1.5px] -translate-x-1/2 bg-gradient-to-t from-transparent via-sky-300/60 to-sky-100" />
            </div>
          </div>

          {/* Range rings */}
          <div className="absolute inset-0 rounded-full border border-sky-400/20" />
          <div className="absolute inset-8 rounded-full border border-sky-400/12" />
          <div className="absolute inset-20 rounded-full border border-sky-400/12" />
          <div className="absolute inset-32 rounded-full border border-sky-400/10" />

          {/* Expanding sonar pings */}
          <div className="auth-ring-ping absolute inset-0 rounded-full border border-sky-300/25" />
          <div className="auth-ring-ping absolute inset-0 rounded-full border border-cyan-300/20 [animation-delay:2.25s]" />

          {/* Sweep pivot dot at the disc centre */}
          <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-200 shadow-[0_0_14px_3px] shadow-sky-400/60" />

          {/* Vessel blips */}
          <span className="auth-ping absolute left-[30%] top-[38%] h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_12px_2px] shadow-sky-400/60" />
          <span className="auth-ping absolute left-[62%] top-[58%] h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_2px] shadow-cyan-400/60 [animation-delay:1.4s]" />
          <span className="auth-ping absolute left-[48%] top-[24%] h-1 w-1 rounded-full bg-sky-200 shadow-[0_0_10px_2px] shadow-sky-300/50 [animation-delay:2.2s]" />
        </div>

        {/* Charted shipping route with a vessel underway */}
        <svg
          className="absolute bottom-24 left-8 hidden h-40 w-80 text-sky-400/25 lg:block"
          viewBox="0 0 308 200"
          fill="none"
        >
          <path
            d="M 8 120 C 90 40, 210 190, 300 70"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <circle cx="8" cy="120" r="4" className="fill-sky-400/70" />
          <circle cx="300" cy="70" r="4" className="fill-cyan-300/70" />
        </svg>
        <div className="auth-ship absolute bottom-24 left-8 hidden lg:block">
          <Ship className="h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-sky-200 drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
        </div>
      </div>

      {/* Brand copy — left-aligned, spread over the full height (lg and up) */}
      <div className="relative z-10 hidden h-full flex-col justify-between p-12 lg:flex lg:max-w-[30rem] xl:max-w-[32rem] xl:p-16 2xl:max-w-[34rem]">
        {/* Brand lockup */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3"
        >
          <Image
            src={logo}
            alt="Vigahs logo"
            width={44}
            height={44}
            priority
            placeholder="blur"
            className="h-11 w-11 rounded-xl object-contain ring-1 ring-white/10"
          />
          <span className="text-lg font-semibold tracking-[0.2em] text-white">
            VIGAHS
          </span>
        </motion.div>

        {/* Headline + capabilities */}
        <div className="max-w-md">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200"
          >
            <span className="auth-ping h-1.5 w-1.5 rounded-full bg-sky-300" />
            Fleet Command Platform
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
            className="text-balance text-4xl font-semibold leading-tight text-white 2xl:text-5xl"
          >
            Command every vessel from a single bridge.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            className="mt-4 text-base leading-relaxed text-slate-300/90"
          >
            The unified operations deck for multi-company shipping fleets —
            voyages, cargo, crews and ports, all in one view.
          </motion.p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map((feature, i) => (
              <motion.li
                key={feature.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.1, ease: "easeOut" }}
                className="group flex items-start gap-3"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.03] text-sky-300 shadow-sm shadow-sky-950/40 ring-1 ring-inset ring-white/5 transition-colors duration-300 group-hover:border-sky-400/30 group-hover:text-sky-200">
                  <feature.icon className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{feature.title}</p>
                  <p className="text-sm text-slate-400">{feature.desc}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Footer stat strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex items-center gap-8 text-slate-400"
        >
          {[
            { value: "24/7", label: "Ops monitoring" },
            { value: "180+", label: "Ports covered" },
            { value: "99.9%", label: "Uptime" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-xl font-semibold text-white">{stat.value}</p>
              <p className="text-xs">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
