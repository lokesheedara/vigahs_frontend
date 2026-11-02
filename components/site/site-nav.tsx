"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LockKeyhole, Menu, X } from "lucide-react";

import logo from "@/public/logo.png";
import { cn } from "@/lib/utils";
import { SITE_LINKS } from "./nav-links";

/** The seal plus a Panchang wordmark. */
export function SiteLogo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)} aria-label="Vigahs Technologies home">
      <Image
        src={logo}
        alt=""
        width={38}
        height={38}
        priority
        className="size-[38px] rounded-full bg-white object-contain ring-1 ring-white/20 transition-transform duration-500 group-hover:rotate-[20deg]"
      />
      <span className="leading-none">
        <span className="block font-display text-[15px] font-bold tracking-[0.04em]">VIGAHS</span>
        <span className="mt-1 block text-[11px] text-mist">Technologies Pte Ltd</span>
      </span>
    </Link>
  );
}

/**
 * Floating navigation bar. Transparent over the hero, then settles into a
 * frosted hull-coloured capsule once the page scrolls. Staff login sits at the
 * far right where returning users expect account access.
 */
export function SiteNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes (adjusting state during
  // render, not in an effect).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-6 rounded-2xl px-3 py-2.5 transition-all duration-500 sm:px-4",
          scrolled || open
            ? "border border-white/10 bg-hull/70 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl"
            : "border border-transparent"
        )}
      >
        <SiteLogo />

        <ul className="hidden items-center gap-1 md:flex">
          {SITE_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive(link.href) ? "text-foam" : "text-mist hover:text-foam"
                )}
              >
                {isActive(link.href) && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white/[0.07] ring-1 ring-white/10"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {link.label === "Live yard" && (
                  <span className="live-dot mr-2 inline-block size-1.5 -translate-y-px rounded-full bg-ok align-middle" />
                )}
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="group hidden items-center gap-2 rounded-full bg-bronze px-4 py-2 text-sm font-semibold text-on-bronze shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_8px_24px_-8px_color-mix(in_oklab,var(--p-bronze)_60%,transparent)] transition hover:bg-[color-mix(in_oklab,var(--p-bronze)_88%,white)] sm:flex"
          >
            <LockKeyhole className="size-4" aria-hidden />
            Staff login
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full text-foam ring-1 ring-white/15 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/10 bg-hull/90 p-3 backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col">
              {SITE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block rounded-xl px-4 py-3 font-display text-lg",
                      isActive(link.href) ? "bg-white/[0.06] text-foam" : "text-mist"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="mt-2">
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 rounded-xl bg-bronze px-4 py-3 font-semibold text-on-bronze"
                >
                  <LockKeyhole className="size-4" aria-hidden />
                  Staff login
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
