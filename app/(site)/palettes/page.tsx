import type { Metadata } from "next";
import { PaletteCard } from "@/components/site/palettes/palette-card";
import { ACTIVE_PALETTE, PALETTES } from "@/src/theme/palettes";

export const metadata: Metadata = {
  title: "Colour palettes",
  robots: { index: false, follow: false },
};

export default function PalettesPage() {
  return (
    <>
      <header className="px-4 pb-12 pt-32 sm:px-6 lg:px-10 lg:pb-16 lg:pt-40">
        <div className="mx-auto max-w-7xl">
          <h1 className="max-w-4xl text-4xl leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">Colour palettes</h1>
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-foam/85 sm:text-xl">
            {PALETTES.length} palettes for the public site and the staff console. Each card previews one on a
            miniature of the product. To switch, set <code className="text-foam">NEXT_PUBLIC_COLOR_PALETTE</code> to
            its id and rebuild. The palette in use now is {ACTIVE_PALETTE.name}.
          </p>
        </div>
      </header>

      <section className="px-4 pb-24 sm:px-6 lg:px-10" aria-label="Palette previews">
        <ul className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-2 xl:gap-8">
          {PALETTES.map((palette) => (
            <li key={palette.id} className="grid">
              <PaletteCard palette={palette} active={palette.id === ACTIVE_PALETTE.id} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
