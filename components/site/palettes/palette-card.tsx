import { Check } from "lucide-react";
import { paletteCssVars, type Palette } from "@/src/theme/palettes";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { PaletteMockUi } from "./palette-mock-ui";
import { PaletteSwatches } from "./palette-swatches";

const ENV_NAME = "NEXT_PUBLIC_COLOR_PALETTE";

interface PaletteCardProps {
  palette: Palette;
  active: boolean;
}

/**
 * One palette, previewed. The palette's custom properties are set on the card,
 * so every palette utility (bg-hull, text-sea, …) inside it takes this
 * palette's colours. The shadcn tokens (bg-card, text-primary, …) are resolved
 * higher up, so they are deliberately not used here.
 */
export function PaletteCard({ palette, active }: PaletteCardProps) {
  const headingId = `palette-${palette.id}`;
  const envLine = `${ENV_NAME}=${palette.id}`;

  return (
    <article
      aria-labelledby={headingId}
      style={paletteCssVars(palette)}
      className={cn(
        "flex flex-col gap-6 rounded-3xl border bg-hull p-5 text-foam sm:p-7",
        active ? "border-bronze" : "border-mist/20",
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={headingId} className="text-2xl leading-tight tracking-tight">
            {palette.name}
          </h2>
          <p className="mt-2 max-w-prose text-sm text-mist">{palette.description}</p>
        </div>
        {active && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bronze px-3 py-1 text-xs font-semibold text-on-bronze">
            <Check className="size-3.5" aria-hidden="true" />
            Active palette
          </span>
        )}
      </header>

      <PaletteMockUi />

      <dl className="space-y-3">
        <div>
          <dt className="mb-1.5 text-xs font-medium tracking-wide text-mist uppercase">Palette id</dt>
          <dd className="flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-lg bg-abyss-deep px-3 py-2 text-sm">{palette.id}</code>
            <CopyButton value={palette.id} label={`${palette.name} palette id`} />
          </dd>
        </div>
        <div>
          <dt className="mb-1.5 text-xs font-medium tracking-wide text-mist uppercase">Environment variable</dt>
          <dd className="flex items-center gap-2">
            <code className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-abyss-deep px-3 py-2 text-sm whitespace-nowrap">
              {envLine}
            </code>
            <CopyButton value={envLine} label={`${palette.name} environment variable`} />
          </dd>
        </div>
      </dl>

      <section aria-label={`${palette.name} colours`}>
        <h3 className="mb-3 text-xs font-medium tracking-wide text-mist uppercase">Colours</h3>
        <PaletteSwatches colors={palette.colors} />
      </section>
    </article>
  );
}
