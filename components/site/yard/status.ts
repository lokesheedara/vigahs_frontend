import { CircleDashed, Gauge, Play, TriangleAlert, Wrench, type LucideIcon } from "lucide-react";
import type { MachineStatus } from "@/content/yard-data";
import { PALETTE_VAR } from "../palette-colors";

export interface StatusMeta {
  label: string;
  icon: LucideIcon;
  /** CSS colour, for inline styles, SVG `style` and glows. */
  color: string;
  /** Tailwind text colour class. */
  text: string;
  /** Tailwind background class. */
  bg: string;
}

/**
 * Status colours: ok for healthy work, sea for live tests, mist for idle,
 * bronze for planned maintenance, alarm for alarms only. Every status also
 * carries an icon and a word, so colour is never the only signal.
 */
export const statusMeta: Record<MachineStatus, StatusMeta> = {
  running: { label: "Running", icon: Play, color: PALETTE_VAR.ok, text: "text-ok", bg: "bg-ok" },
  testing: { label: "Testing", icon: Gauge, color: PALETTE_VAR.sea, text: "text-sea", bg: "bg-sea" },
  idle: { label: "Idle", icon: CircleDashed, color: PALETTE_VAR.mist, text: "text-mist", bg: "bg-mist" },
  maintenance: { label: "Maintenance", icon: Wrench, color: PALETTE_VAR.bronze, text: "text-bronze", bg: "bg-bronze" },
  alarm: { label: "Alarm", icon: TriangleAlert, color: PALETTE_VAR.alarm, text: "text-alarm", bg: "bg-alarm" },
};

/** Locale-independent number formatting (identical on server and client). */
export function formatNumber(value: number, decimals = 0): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const [int, frac] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = value < 0 && Number(fixed) !== 0 ? "-" : "";
  return frac ? `${sign}${grouped}.${frac}` : `${sign}${grouped}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-09-14" → "14 Sep 2026", without timezone surprises. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
