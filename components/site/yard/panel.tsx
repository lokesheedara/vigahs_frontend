import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  /** Short context to the right of the title. */
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Visual weight: "glass" for most panels, "deep" for recessed ones. */
  tone?: "glass" | "deep";
  id?: string;
}

/** Glass panel used across the yard bento. Radius is set per use. */
export function Panel({ title, meta, children, className, tone = "glass", id }: PanelProps) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "relative overflow-hidden border border-white/[0.08] p-5 backdrop-blur-md sm:p-6",
        tone === "glass"
          ? "rounded-3xl bg-[linear-gradient(180deg,color-mix(in_oklab,var(--p-hull-raised)_72%,transparent),color-mix(in_oklab,var(--p-hull)_50%,transparent))] shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]"
          : "rounded-2xl bg-abyss-deep/60",
        className
      )}
    >
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={headingId} className="font-body text-[15px] font-semibold tracking-normal text-foam">
          {title}
        </h2>
        {meta ? <div className="text-xs text-mist">{meta}</div> : null}
      </header>
      {children}
    </section>
  );
}

/** Small status pill: icon + word + colour. */
export function StatusText({
  icon: Icon,
  label,
  className,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium", className)}>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {label}
    </span>
  );
}
