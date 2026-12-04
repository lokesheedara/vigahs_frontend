"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  RPM_JITTER,
  START_TICK,
  featuredRun,
  initialTrace,
  machines as initialMachines,
  runReadings,
  runTarget,
  seeded,
  vessels as initialVessels,
  type Machine,
  type MachineStatus,
  type Metric,
  type Vessel,
} from "@/content/yard-data";

/** How often the sample telemetry moves. */
export const TICK_MS = 1500;

interface LiveState {
  tick: number;
  machines: Machine[];
  trace: number[];
  vessels: Vessel[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function nextMetric(m: Metric, rand: () => number, rpm: number): Metric {
  const b = m.behaviour;
  let value = m.value;
  if (b.kind === "run-in") {
    // Speed follows the trace; other engine readings ease towards their steady state.
    const target = runReadings(rpm)[b.channel];
    value = b.channel === "speed" ? rpm : clamp(value + (target - value) * 0.3 + (rand() - 0.5) * (m.max - m.min) * 0.006, m.min, m.max);
  } else if (b.kind === "steady") {
    if (b.jitter === 0) return m;
    const mid = (m.min + m.max) / 2;
    value = clamp(value + (mid - value) * 0.12 + (rand() - 0.5) * 2 * b.jitter, m.min, m.max);
  } else {
    value += b.rate * (0.6 + rand() * 0.8);
    if (value > m.max) value = m.min;
  }
  return { ...m, value };
}

/** Pure step: all randomness comes from the seed handed in. */
function step(s: LiveState, seed: number): LiveState {
  const rand = seeded(seed);
  const tick = s.tick + 1;
  const { target } = runTarget(tick);
  const prev = s.trace[s.trace.length - 1];
  const noise = target > 50 ? (rand() - 0.5) * RPM_JITTER : 0;
  const rpm = Math.max(0, prev + (target - prev) * 0.7 + noise);

  const machines = s.machines.map((m) => {
    if (m.status === "idle" || m.status === "maintenance") return m;
    return {
      ...m,
      metric: nextMetric(m.metric, rand, rpm),
      secondary: m.secondary ? nextMetric(m.secondary, rand, rpm) : undefined,
      utilisation: clamp(m.utilisation + (rand() - 0.5) * 1.4, 5, 99),
      health: clamp(m.health + (rand() - 0.52) * 0.08, 40, 100),
    };
  });

  const vessels = s.vessels.map((v) => ({ ...v, progress: Math.min(100, v.progress + v.rate * (0.5 + rand())) }));

  return { tick, machines, trace: [...s.trace.slice(1), rpm], vessels };
}

interface YardContextValue extends LiveState {
  /** Statuses chosen in the filter chips; empty means all. */
  filter: MachineStatus[];
  toggleStatus: (s: MachineStatus) => void;
  clearFilter: () => void;
  isVisible: (m: Machine) => boolean;
  selectedId: string | null;
  select: (id: string | null) => void;
  /** Current stage of the featured engine run-in. */
  stageLabel: string;
}

const YardContext = createContext<YardContextValue | null>(null);

export function useYard() {
  const ctx = useContext(YardContext);
  if (!ctx) throw new Error("useYard must be used inside <YardProvider>");
  return ctx;
}

/**
 * Holds the sample telemetry and moves it every TICK_MS. Initial values are
 * deterministic, so the server render matches; ticking starts after mount and
 * pauses while the tab is hidden.
 */
export function YardProvider({ children, defaultSelected = featuredRun.machineId }: { children: ReactNode; defaultSelected?: string | null }) {
  const [state, setState] = useState<LiveState>(() => ({
    tick: START_TICK,
    machines: initialMachines,
    trace: initialTrace,
    vessels: initialVessels,
  }));
  const [filter, setFilter] = useState<MachineStatus[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelected);

  useEffect(() => {
    let id: number | undefined;
    const start = () => {
      if (id !== undefined) return;
      id = window.setInterval(() => {
        const seed = Math.floor(Math.random() * 2 ** 32);
        setState((s) => step(s, seed));
      }, TICK_MS);
    };
    const stop = () => {
      if (id === undefined) return;
      window.clearInterval(id);
      id = undefined;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const toggleStatus = useCallback((s: MachineStatus) => {
    setFilter((f) => (f.includes(s) ? f.filter((x) => x !== s) : [...f, s]));
  }, []);
  const clearFilter = useCallback(() => setFilter([]), []);

  const value = useMemo<YardContextValue>(
    () => ({
      ...state,
      filter,
      toggleStatus,
      clearFilter,
      isVisible: (m) => filter.length === 0 || filter.includes(m.status),
      selectedId,
      select: setSelectedId,
      stageLabel: runTarget(state.tick).label,
    }),
    [state, filter, toggleStatus, clearFilter, selectedId]
  );

  return <YardContext.Provider value={value}>{children}</YardContext.Provider>;
}

/* -------------------------------------------------------------------------- */
/* Singapore clock                                                             */
/* -------------------------------------------------------------------------- */

function subscribeSeconds(cb: () => void) {
  const id = window.setInterval(cb, 1000);
  return () => window.clearInterval(id);
}
const getSeconds = () => Math.floor(Date.now() / 1000);
const getServerSeconds = () => null;

/** Epoch seconds on the client, null during the server render. */
export function useEpochSeconds(): number | null {
  return useSyncExternalStore(subscribeSeconds, getSeconds, getServerSeconds);
}

const sgTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Singapore",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
const sgDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Singapore",
  weekday: "short",
  day: "numeric",
  month: "short",
});

export function formatSgTime(seconds: number) {
  return sgTime.format(new Date(seconds * 1000));
}
export function formatSgDate(seconds: number) {
  return sgDate.format(new Date(seconds * 1000));
}

/** Hours since Singapore midnight, as a fraction (for the tide chart). */
export function sgHourOfDay(seconds: number) {
  return (((seconds + 8 * 3600) % 86400) + 86400) % 86400 / 3600;
}
