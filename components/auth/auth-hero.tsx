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
 * AuthHero — the branded, animated maritime panel shown beside the login form.
 *
 * Renders the company lockup, headline and a set of capability highlights over
 * a decorative "command bridge" scene (radar sweep + charted shipping route).
 * Hidden on small screens where the login card takes the full width.
 */
export function AuthHero() {
  return (
    <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      {/* Decorative scene */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 auth-grid" />

        {/* Radar disc */}
        <div className="absolute -right-24 top-16 h-[26rem] w-[26rem] rounded-full border border-sky-400/10">
          <div className="absolute inset-8 rounded-full border border-sky-400/10" />
          <div className="absolute inset-20 rounded-full border border-sky-400/10" />
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <div className="auth-radar absolute inset-0" />
          </div>
          {/* Vessel blips */}
          <span className="auth-ping absolute left-[30%] top-[38%] h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_12px_2px] shadow-sky-400/60" />
          <span className="auth-ping absolute left-[62%] top-[58%] h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_2px] shadow-cyan-400/60 [animation-delay:1.4s]" />
          <span className="auth-ping absolute left-[48%] top-[24%] h-1 w-1 rounded-full bg-sky-200 shadow-[0_0_10px_2px] shadow-sky-300/50 [animation-delay:2.2s]" />
        </div>

        {/* Charted shipping route with a vessel underway (bottom-left → top) */}
        <svg
          className="absolute left-0 top-0 h-[760px] w-[400px] text-sky-400/25"
          viewBox="0 0 400 760"
          preserveAspectRatio="xMinYMin meet"
          fill="none"
        >
          <path
            d="M 40 720 C 120 480, 360 440, 300 120"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 8"
          />
          <circle cx="40" cy="720" r="5" className="fill-sky-400/70" />
          <circle cx="300" cy="120" r="5" className="fill-cyan-300/70" />
        </svg>
        <div className="auth-ship absolute left-0 top-0">
          <Ship className="h-28 w-28 -translate-x-1/2 -translate-y-1/2 text-sky-200 drop-shadow-[0_0_22px_rgba(56,189,248,0.9)]" />
        </div>

        {/* Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/30" />
      </div>

      {/* Brand lockup */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 flex items-center gap-3"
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
      <div className="relative z-10 max-w-md">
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
          className="text-balance text-4xl font-semibold leading-tight text-white xl:text-5xl"
        >
          Command every vessel from a single bridge.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          className="mt-4 text-base leading-relaxed text-slate-300/90"
        >
          The unified operations deck for multi-company shipping fleets — voyages,
          cargo, crews and ports, all in one view.
        </motion.p>

        <ul className="mt-10 space-y-5">
          {FEATURES.map((feature, i) => (
            <motion.li
              key={feature.title}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.1, ease: "easeOut" }}
              className="flex items-start gap-3"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-sky-300">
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
        className="relative z-10 flex items-center gap-8 text-slate-400"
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
  );
}
