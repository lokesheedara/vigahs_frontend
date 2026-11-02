import type { PaletteColors } from "@/src/theme/palettes";
import { ROLES } from "./roles";

/** One swatch per palette role, with the role name, its use and the exact hex value. */
export function PaletteSwatches({ colors }: { colors: PaletteColors }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {ROLES.map(({ key, label, use }) => (
        <li key={key} className="min-w-0">
          <span
            aria-hidden="true"
            className="block h-10 rounded-lg border border-white/15"
            style={{ backgroundColor: colors[key] }}
          />
          <span className="mt-2 block truncate text-sm font-medium text-foam">{label}</span>
          <span className="block truncate text-xs text-mist">{use}</span>
          <code className="block text-xs tabular-nums text-foam/80">{colors[key]}</code>
        </li>
      ))}
    </ul>
  );
}
