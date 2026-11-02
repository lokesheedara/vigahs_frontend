import type { PaletteColors } from "@/src/theme/palettes";

export interface RoleInfo {
  key: keyof PaletteColors;
  label: string;
  use: string;
}

/** Every palette role in display order, with what it is used for. */
export const ROLES: readonly RoleInfo[] = [
  { key: "abyss", label: "Abyss", use: "Page background" },
  { key: "abyssDeep", label: "Abyss deep", use: "Sidebar, footer" },
  { key: "hull", label: "Hull", use: "Cards" },
  { key: "hullRaised", label: "Hull raised", use: "Raised surfaces" },
  { key: "steel", label: "Steel", use: "Strong borders" },
  { key: "foam", label: "Foam", use: "Primary text" },
  { key: "mist", label: "Mist", use: "Secondary text" },
  { key: "bronze", label: "Bronze", use: "Primary actions" },
  { key: "bronzeDeep", label: "Bronze deep", use: "Action shade" },
  { key: "onBronze", label: "On bronze", use: "Text on actions" },
  { key: "sea", label: "Sea", use: "Links, charts, focus" },
  { key: "alarm", label: "Alarm", use: "Errors, overdue" },
  { key: "ok", label: "OK", use: "Success, passed" },
];
