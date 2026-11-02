"use client"

import { useSyncExternalStore } from "react"

const TZ = "Asia/Singapore"

const isoFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})
const hourFormatter = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" })
const labelFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
})

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000)
  return () => window.clearInterval(id)
}

/** A string snapshot (stable between renders) of the Singapore date and hour. */
function getSnapshot() {
  const now = new Date()
  return `${isoFormatter.format(now)}|${hourFormatter.format(now)}|${labelFormatter.format(now)}`
}

function getServerSnapshot() {
  return null
}

export interface SingaporeToday {
  /** `YYYY-MM-DD` in Singapore. */
  iso: string
  /** "Wednesday 28 October 2026". */
  label: string
  /** "Good morning" / "Good afternoon" / "Good evening". */
  greeting: string
}

/**
 * Today at the yard. `null` during the server render so the markup never
 * disagrees with the browser; refreshed every minute.
 */
export function useSingaporeToday(): SingaporeToday | null {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  if (!snapshot) return null
  const [iso, hourText, label] = snapshot.split("|")
  const hour = Number(hourText)
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"
  return { iso, label, greeting }
}
