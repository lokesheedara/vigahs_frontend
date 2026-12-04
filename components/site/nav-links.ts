export interface SiteLink {
  href: string;
  label: string;
}

/** Primary navigation for the public site, in reading order. */
export const SITE_LINKS: SiteLink[] = [
  { href: "/services", label: "Services" },
  { href: "/yard", label: "Live yard" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
