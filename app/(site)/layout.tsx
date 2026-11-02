import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { SmoothScroll } from "@/components/site/smooth-scroll";

/**
 * Public marketing site. Always dark ("night dock"), independent of the ERP's
 * theme toggle: `.dark` gives shared primitives their dark tokens and `.site`
 * swaps in the site palette and type.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark site relative flex min-h-screen flex-col [color-scheme:dark]">
      <SmoothScroll />
      <SiteNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
