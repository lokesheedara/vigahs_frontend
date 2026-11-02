"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ServiceArt } from "./service-art";

export interface ServiceIndexItem {
  slug: string;
  title: string;
  summary: string;
  capabilities: string[];
}

/**
 * The services index: six large rows. Hover or focus a row and it opens to
 * show its summary and lead capabilities while the illustration redraws.
 * Below lg the summaries are always visible (touch has no hover).
 */
export function ServicesIndex({ items }: { items: ServiceIndexItem[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const current = items[active] ?? items[0];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
      <ul className="border-b border-white/[0.08]">
        {items.map((item, i) => {
          const isActive = i === active;
          return (
            <li
              key={item.slug}
              className="relative border-t border-white/[0.08]"
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(i);
              }}
              onFocus={() => setActive(i)}
            >
              {isActive && (
                <motion.span
                  layoutId="services-active-bar"
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 hidden w-0.5 bg-sea lg:block"
                  transition={{ type: "spring", stiffness: 420, damping: 40 }}
                />
              )}
              <Link
                href={`/services/${item.slug}`}
                className="group flex items-start justify-between gap-6 py-6 outline-none focus-visible:ring-2 focus-visible:ring-sea/70 focus-visible:ring-offset-2 focus-visible:ring-offset-abyss lg:pl-6"
              >
                <h3
                  className={cn(
                    "text-2xl leading-[1.05] tracking-tight transition-colors duration-300 sm:text-3xl lg:text-4xl",
                    isActive ? "text-foam" : "text-foam/45"
                  )}
                >
                  {item.title}
                </h3>
                <ArrowUpRight
                  className={cn(
                    "mt-1 size-6 shrink-0 transition-all duration-300",
                    isActive ? "translate-x-0 text-sea opacity-100" : "-translate-x-1 text-mist opacity-40"
                  )}
                  aria-hidden="true"
                />
              </Link>

              <p className="max-w-xl pb-6 text-mist lg:hidden">{item.summary}</p>

              <div className="hidden lg:block">
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      key="panel"
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="max-w-xl space-y-5 pb-8 pl-6">
                        <p className="text-lg leading-relaxed text-mist">{item.summary}</p>
                        <ul className="space-y-2 text-[0.95rem] text-foam/80">
                          {item.capabilities.slice(0, 4).map((c) => (
                            <li key={c} className="flex gap-3">
                              <span aria-hidden="true" className="mt-[0.65em] h-px w-4 shrink-0 bg-sea" />
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden lg:block">
        <div className="blueprint-grid sticky top-28 aspect-square overflow-hidden rounded-[2.5rem] border border-white/[0.08] bg-hull/60 p-10 backdrop-blur-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-sea/10 blur-3xl"
          />
          <ServiceArt slug={current.slug} className="relative size-full" />
        </div>
      </div>
    </div>
  );
}
