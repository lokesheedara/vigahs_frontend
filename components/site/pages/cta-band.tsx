import Link from "next/link";
import { Phone } from "lucide-react";
import { Reveal } from "@/components/site/reveal";

interface CtaBandProps {
  title: string;
  body: string;
  label?: string;
  href?: string;
  /** Optional second action, e.g. a click-to-call link. */
  phone?: { label: string; href: string };
}

/** Closing call-to-action panel with the one bronze action on the page. */
export function CtaBand({ title, body, label = "Request a quote", href = "/contact", phone }: CtaBandProps) {
  return (
    <section className="px-4 pb-24 pt-8 sm:px-6 lg:px-10">
      <Reveal className="caustics relative mx-auto max-w-7xl overflow-hidden rounded-[2.25rem] border border-white/[0.08] bg-hull/70 px-6 py-14 sm:px-12 sm:py-20">
        <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">{title}</h2>
            <p className="mt-5 text-lg text-mist">{body}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={href}
              className="inline-flex h-12 items-center rounded-full bg-bronze px-7 font-semibold text-on-bronze transition-colors hover:bg-[color-mix(in_oklab,var(--p-bronze)_88%,white)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
            >
              {label}
            </Link>
            {phone && (
              <a
                href={phone.href}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-6 font-medium text-foam transition-colors hover:border-sea/60 hover:text-sea focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea"
              >
                <Phone className="size-4" aria-hidden="true" />
                {phone.label}
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
