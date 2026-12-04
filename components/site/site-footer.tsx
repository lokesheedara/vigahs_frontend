import Link from "next/link";

import { company, services } from "@/content/company";
import { SITE_LINKS } from "./nav-links";
import { SiteLogo } from "./site-nav";

/**
 * Footer: an oversized wordmark sinking below the waterline, with the real
 * contact details and the service index above it.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-abyss-deep">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 pt-20 pb-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          <SiteLogo />
          <p className="max-w-xs text-sm leading-relaxed text-mist">{company.tagline}</p>
        </div>

        <div>
          <h2 className="mb-4 font-body text-sm font-semibold tracking-normal text-foam">Services</h2>
          <ul className="space-y-2.5 text-sm text-mist">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="transition-colors hover:text-foam">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-body text-sm font-semibold tracking-normal text-foam">Company</h2>
          <ul className="space-y-2.5 text-sm text-mist">
            {SITE_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-foam">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/login" className="transition-colors hover:text-foam">
                Staff login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-body text-sm font-semibold tracking-normal text-foam">Reach the yard</h2>
          <address className="space-y-2.5 text-sm not-italic text-mist">
            <p>{company.address.full}</p>
            {company.phones.slice(0, 2).map((p) => (
              <p key={p}>
                <a href={`tel:${p.replace(/\s/g, "")}`} className="tabular-nums transition-colors hover:text-foam">
                  {p}
                </a>
              </p>
            ))}
            {company.emails.map((e) => (
              <p key={e}>
                <a href={`mailto:${e}`} className="text-sea transition-colors hover:text-foam">
                  {e}
                </a>
              </p>
            ))}
          </address>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-6 pb-6 text-xs text-mist/70">
        <p>© {year} {company.legalName}</p>
        <p>Singapore</p>
      </div>

      {/* The wordmark sits half under the waterline. */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="translate-y-[38%] bg-gradient-to-b from-white/[0.09] to-transparent bg-clip-text text-center font-display text-[22vw] leading-none font-bold text-transparent">
          VIGAHS
        </p>
      </div>
    </footer>
  );
}
