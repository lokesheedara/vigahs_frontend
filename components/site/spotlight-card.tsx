"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PALETTE_VAR, mix } from "./palette-colors";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  /** Colour of the light that follows the pointer. */
  tint?: "sea" | "bronze";
}

/**
 * A hull-coloured panel lit by a soft torch that follows the pointer, with a
 * matching glint along the border. Pointer position is written to CSS
 * variables directly, so moving the mouse never re-renders React.
 */
export function SpotlightCard({ children, className, tint = "sea" }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      style={
        {
          "--spot": PALETTE_VAR[tint],
          background: `radial-gradient(420px circle at var(--mx, -999px) var(--my, -999px), ${mix("var(--spot)", 10)}, transparent 45%), linear-gradient(180deg, ${mix(PALETTE_VAR.hullRaised, 75)}, ${mix(PALETTE_VAR.hull, 55)})`,
        } as React.CSSProperties
      }
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-white/[0.08] backdrop-blur-sm",
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:p-px before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100",
        "before:[background:radial-gradient(300px_circle_at_var(--mx)_var(--my),color-mix(in_oklab,var(--spot)_55%,transparent),transparent_60%)] before:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
        className
      )}
    >
      {children}
    </div>
  );
}
