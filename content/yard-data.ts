/**
 * SAMPLE DATA for the public "Live yard" showcase at /yard.
 *
 * Everything here is illustrative: equipment IDs, vessels, jobs, crew initials,
 * readings, job reports and conditions are invented to demonstrate what the yard
 * dashboard looks like. Vessel names are fictional; clients are described by
 * type only. Nothing in this file is a real record and the UI must always show
 * the "Sample data for demonstration" note next to it.
 *
 * Initial values are fixed (or come from a seeded generator) so server and
 * client render the same markup; live ticking starts on the client.
 */

import type { services } from "@/content/company";

/** Service category slugs, used to tag jobs. */
export type ServiceSlug = (typeof services)[number]["slug"];

export const YARD_SAMPLE_NOTE = "Sample data for demonstration. Not live operational records.";

/* -------------------------------------------------------------------------- */
/* Statuses                                                                    */
/* -------------------------------------------------------------------------- */

export const machineStatuses = ["running", "testing", "idle", "maintenance", "alarm"] as const;
export type MachineStatus = (typeof machineStatuses)[number];

/* -------------------------------------------------------------------------- */
/* Yard layout (world units for the isometric map; 1 unit is roughly 8 m)      */
/* -------------------------------------------------------------------------- */

export type BayKind = "building" | "pad" | "quay";

export interface Bay {
  id: string;
  name: string;
  kind: BayKind;
  /** Footprint on the yard plane. */
  x: number;
  y: number;
  w: number;
  d: number;
  /** Extrusion height. */
  h: number;
}

/** Yard plane is x 0..12, y 0..7. The sea starts at y = 7 (the quay edge). */
export const YARD_SIZE = { w: 12, d: 7, sea: 4.4 } as const;

export const bays: Bay[] = [
  { id: "machine-shop", name: "Machine shop", kind: "building", x: 0.4, y: 0.4, w: 3.0, d: 2.2, h: 1.35 },
  { id: "test-bay", name: "Engine test bay", kind: "pad", x: 4.0, y: 0.4, w: 4.0, d: 2.8, h: 0.14 },
  { id: "turbo-shop", name: "Turbo and injector shop", kind: "building", x: 8.7, y: 0.4, w: 2.9, d: 2.4, h: 1.1 },
  { id: "plant", name: "Cleaning and plant room", kind: "building", x: 0.4, y: 3.3, w: 2.0, d: 1.7, h: 0.8 },
  { id: "fitting", name: "Fitting and press bay", kind: "pad", x: 3.1, y: 3.7, w: 3.1, d: 1.9, h: 0.32 },
  { id: "laydown", name: "Laydown and spares", kind: "pad", x: 7.0, y: 3.5, w: 4.6, d: 2.3, h: 0.14 },
  { id: "quay", name: "Quay apron", kind: "quay", x: 0, y: 6.2, w: 12, d: 0.8, h: 0.08 },
];

/* -------------------------------------------------------------------------- */
/* Machines                                                                    */
/* -------------------------------------------------------------------------- */

export type MachineType =
  | "test-bench"
  | "pump-rig"
  | "injector-stand"
  | "valve-grinder"
  | "balancing-machine"
  | "cleaning-tank"
  | "lathe"
  | "boring-machine"
  | "press"
  | "compressor"
  | "crane"
  | "forklift"
  | "van";

/** Readings taken from the engine during the featured run-in. */
export type RunChannel = "speed" | "exhaust" | "lubeOil";

/** How a reading moves while the machine is working. */
export type MetricBehaviour =
  | { kind: "steady"; jitter: number }
  | { kind: "climb"; rate: number }
  | { kind: "run-in"; channel: RunChannel };

export interface Metric {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  decimals: number;
  behaviour: MetricBehaviour;
}

export interface Machine {
  id: string;
  name: string;
  type: MachineType;
  typeLabel: string;
  bayId: string;
  /** Position on the yard plane (world units). */
  pos: { x: number; y: number };
  status: MachineStatus;
  utilisation: number;
  health: number;
  /** ISO date (yyyy-mm-dd). */
  lastService: string;
  metric: Metric;
  secondary?: Metric;
  /** Short line about what it is doing right now. */
  note: string;
}

const steady = (jitter: number): MetricBehaviour => ({ kind: "steady", jitter });
const climb = (rate: number): MetricBehaviour => ({ kind: "climb", rate });

/* --- The featured run-in on engine test bench TB-01 ------------------------ */

export const featuredRun = {
  machineId: "TB-01",
  engine: "Port main engine",
  vessel: "Lion Harbour 7",
  /** High-speed four-stroke engine, after a major overhaul. */
  ratedRpm: 1800,
  idleRpm: 650,
  /** Overspeed trip, 115% of rated speed. */
  tripRpm: 2070,
  /** Exhaust gas temperature alarm. */
  exhaustAlarmC: 480,
  /** Low lube oil pressure alarm. */
  lubeOilLowBar: 1.5,
} as const;

const IDLE = featuredRun.idleRpm / featuredRun.ratedRpm;

/** One run-in programme, in ticks. Stages are ramps and holds, as a share of rated speed. */
const RUN_STAGES: { to: number; ticks: number; label: string }[] = [
  { to: IDLE, ticks: 4, label: "Starting, building oil pressure" },
  { to: IDLE, ticks: 8, label: "Idling, checking for leaks" },
  { to: 0.5, ticks: 5, label: "Ramping to 50% speed" },
  { to: 0.5, ticks: 8, label: "Running in at 50%" },
  { to: 0.75, ticks: 5, label: "Ramping to 75% speed" },
  { to: 0.75, ticks: 8, label: "Running in at 75%" },
  { to: 1, ticks: 5, label: "Ramping to rated speed" },
  { to: 1, ticks: 22, label: "Holding rated speed, readings logged" },
  { to: IDLE, ticks: 6, label: "Back to idle for cool-down" },
  { to: IDLE, ticks: 8, label: "Cooling down at idle" },
  { to: 0, ticks: 4, label: "Stopping the engine" },
  { to: 0, ticks: 6, label: "Stopped, crankcase checks" },
];

export const RUN_CYCLE_TICKS = RUN_STAGES.reduce((sum, s) => sum + s.ticks, 0);

/** Target engine speed (rpm) and stage for a tick within the run-in programme. */
export function runTarget(tick: number): { target: number; label: string; stage: number } {
  const t = ((tick % RUN_CYCLE_TICKS) + RUN_CYCLE_TICKS) % RUN_CYCLE_TICKS;
  let start = 0;
  let from = 0;
  for (let i = 0; i < RUN_STAGES.length; i++) {
    const s = RUN_STAGES[i];
    if (t < start + s.ticks) {
      const k = (t - start + 1) / s.ticks;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const frac = from + (s.to - from) * eased;
      return { target: frac * featuredRun.ratedRpm, label: s.label, stage: i };
    }
    start += s.ticks;
    from = s.to;
  }
  return { target: 0, label: RUN_STAGES[RUN_STAGES.length - 1].label, stage: RUN_STAGES.length - 1 };
}

/**
 * Steady-state readings for an engine speed: exhaust gas temperature rises
 * with speed and load, lube oil pressure follows the attached pump.
 */
export function runReadings(rpm: number): Record<RunChannel, number> {
  const k = Math.max(0, rpm) / featuredRun.ratedRpm;
  const turning = rpm > 50;
  return {
    speed: rpm,
    exhaust: turning ? 34 + 400 * Math.pow(k, 1.5) : 34,
    lubeOil: turning ? 1.6 + 2.9 * k : 0,
  };
}

/** Small seeded PRNG (mulberry32) so initial values match on server and client. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Number of points kept in the engine-speed trace. */
export const TRACE_LENGTH = 72;
/** The tick the page opens on: mid-way through the hold at rated speed. */
export const START_TICK = 54;
/** Speed jitter (rpm) while the engine is turning. */
export const RPM_JITTER = 8;

export const initialTrace: number[] = (() => {
  const rand = seeded(1800);
  const out: number[] = [];
  for (let i = START_TICK - TRACE_LENGTH + 1; i <= START_TICK; i++) {
    const { target } = runTarget(i);
    out.push(Math.max(0, target + (target > 50 ? (rand() - 0.5) * RPM_JITTER : 0)));
  }
  return out;
})();

const startRpm = initialTrace[initialTrace.length - 1];

export const machines: Machine[] = [
  {
    id: "TB-01",
    name: "Engine test bench 1,200 kW",
    type: "test-bench",
    typeLabel: "Engine test bench with water brake",
    bayId: "test-bay",
    pos: { x: 6.9, y: 1.9 },
    status: "testing",
    utilisation: 86,
    health: 96,
    lastService: "2026-09-14",
    metric: {
      label: "Engine speed",
      unit: "rpm",
      value: startRpm,
      min: 0,
      max: featuredRun.tripRpm,
      decimals: 0,
      behaviour: { kind: "run-in", channel: "speed" },
    },
    secondary: {
      label: "Exhaust gas",
      unit: "°C",
      value: runReadings(startRpm).exhaust,
      min: 0,
      max: featuredRun.exhaustAlarmC,
      decimals: 0,
      behaviour: { kind: "run-in", channel: "exhaust" },
    },
    note: "Run-in of the port main engine, Lion Harbour 7",
  },
  {
    id: "PR-01",
    name: "Pump test rig",
    type: "pump-rig",
    typeLabel: "Pump test rig",
    bayId: "test-bay",
    pos: { x: 5.0, y: 1.2 },
    status: "testing",
    utilisation: 64,
    health: 93,
    lastService: "2026-08-02",
    metric: { label: "Discharge", unit: "bar", value: 6.8, min: 6.5, max: 7.1, decimals: 1, behaviour: steady(0.08) },
    secondary: { label: "Flow", unit: "m³/h", value: 84, min: 80, max: 88, decimals: 0, behaviour: steady(1.2) },
    note: "Performance test, FW cooling pump after overhaul",
  },
  {
    id: "LT-01",
    name: "Heavy-duty lathe, 6 m bed",
    type: "lathe",
    typeLabel: "Centre lathe",
    bayId: "machine-shop",
    pos: { x: 1.2, y: 1.3 },
    status: "running",
    utilisation: 78,
    health: 90,
    lastService: "2026-07-21",
    metric: { label: "Spindle", unit: "rpm", value: 180, min: 170, max: 190, decimals: 0, behaviour: steady(3) },
    secondary: { label: "Job done", unit: "%", value: 42, min: 0, max: 100, decimals: 0, behaviour: climb(0.6) },
    note: "Turning a new shaft sleeve for FO purifier 1",
  },
  {
    id: "HB-01",
    name: "Horizontal boring machine",
    type: "boring-machine",
    typeLabel: "Horizontal boring machine",
    bayId: "machine-shop",
    pos: { x: 2.7, y: 1.7 },
    status: "running",
    utilisation: 71,
    health: 88,
    lastService: "2026-06-30",
    metric: { label: "Spindle", unit: "rpm", value: 62, min: 58, max: 66, decimals: 0, behaviour: steady(1.5) },
    note: "Line-boring a reduction gearbox housing",
  },
  {
    id: "OC-01",
    name: "Overhead crane 10 t",
    type: "crane",
    typeLabel: "Overhead travelling crane",
    bayId: "machine-shop",
    pos: { x: 1.9, y: 0.8 },
    status: "running",
    utilisation: 55,
    health: 94,
    lastService: "2026-09-03",
    metric: { label: "Hook load", unit: "t", value: 1.8, min: 1.7, max: 1.9, decimals: 1, behaviour: steady(0.02) },
    note: "Lifting a cylinder head onto the bench",
  },
  {
    id: "VG-01",
    name: "Valve-seat grinding machine",
    type: "valve-grinder",
    typeLabel: "Valve and seat grinder",
    bayId: "turbo-shop",
    pos: { x: 9.2, y: 2.3 },
    status: "maintenance",
    utilisation: 0,
    health: 68,
    lastService: "2026-10-27",
    metric: { label: "Spindle", unit: "rpm", value: 0, min: 0, max: 400, decimals: 0, behaviour: steady(0) },
    note: "Grinding head bearing renewal",
  },
  {
    id: "IT-01",
    name: "Fuel injector test stand",
    type: "injector-stand",
    typeLabel: "Injector test stand",
    bayId: "turbo-shop",
    pos: { x: 9.9, y: 0.9 },
    status: "testing",
    utilisation: 69,
    health: 92,
    lastService: "2026-08-19",
    metric: { label: "Opening pressure", unit: "bar", value: 312, min: 306, max: 318, decimals: 0, behaviour: steady(2) },
    note: "Setting DG2 injectors, 5 of 8 done",
  },
  {
    id: "BM-01",
    name: "Turbo rotor balancing machine",
    type: "balancing-machine",
    typeLabel: "Dynamic balancing machine",
    bayId: "turbo-shop",
    pos: { x: 10.8, y: 1.8 },
    status: "running",
    utilisation: 74,
    health: 91,
    lastService: "2026-09-22",
    metric: { label: "Unbalance", unit: "g·mm", value: 4.2, min: 3.6, max: 4.8, decimals: 1, behaviour: steady(0.15) },
    secondary: { label: "Rotor speed", unit: "rpm", value: 1200, min: 1180, max: 1220, decimals: 0, behaviour: steady(6) },
    note: "Balancing turbocharger A rotor, Pulau Mariner",
  },
  {
    id: "UC-01",
    name: "Ultrasonic cleaning tank 2,000 L",
    type: "cleaning-tank",
    typeLabel: "Ultrasonic cleaning tank",
    bayId: "plant",
    pos: { x: 1.0, y: 4.2 },
    status: "running",
    utilisation: 62,
    health: 91,
    lastService: "2026-08-11",
    metric: { label: "Bath", unit: "°C", value: 62, min: 60, max: 64, decimals: 0, behaviour: steady(0.4) },
    secondary: { label: "Cycle", unit: "%", value: 38, min: 0, max: 100, decimals: 0, behaviour: climb(1.2) },
    note: "Cleaning a turbocharger nozzle ring and casings",
  },
  {
    id: "AC-02",
    name: "Air compressor 750 cfm",
    type: "compressor",
    typeLabel: "Workshop air compressor",
    bayId: "plant",
    pos: { x: 1.9, y: 4.6 },
    status: "alarm",
    utilisation: 31,
    health: 54,
    lastService: "2026-05-17",
    metric: { label: "Discharge temp", unit: "°C", value: 112, min: 108, max: 116, decimals: 0, behaviour: steady(0.8) },
    note: "High discharge temperature, crew notified",
  },
  {
    id: "HP-01",
    name: "Hydraulic workshop press 150 t",
    type: "press",
    typeLabel: "Hydraulic press",
    bayId: "fitting",
    pos: { x: 4.2, y: 4.6 },
    status: "running",
    utilisation: 47,
    health: 89,
    lastService: "2026-07-09",
    metric: { label: "Ram pressure", unit: "bar", value: 214, min: 205, max: 222, decimals: 0, behaviour: steady(3) },
    note: "Pressing new bearings onto a pump shaft",
  },
  {
    id: "FL-01",
    name: "Forklift 5 t",
    type: "forklift",
    typeLabel: "Forklift",
    bayId: "laydown",
    pos: { x: 9.6, y: 5.0 },
    status: "running",
    utilisation: 58,
    health: 87,
    lastService: "2026-09-30",
    metric: { label: "On forks", unit: "t", value: 1.4, min: 1.3, max: 1.5, decimals: 1, behaviour: steady(0.03) },
    note: "Moving pallets of spares to the test bay",
  },
  {
    id: "MC-01",
    name: "Mobile crane 50 t",
    type: "crane",
    typeLabel: "Mobile crane",
    bayId: "quay",
    pos: { x: 5.6, y: 6.55 },
    status: "running",
    utilisation: 67,
    health: 93,
    lastService: "2026-08-28",
    metric: { label: "Hook load", unit: "t", value: 2.6, min: 2.5, max: 2.7, decimals: 1, behaviour: steady(0.03) },
    secondary: { label: "Radius", unit: "m", value: 14.0, min: 13.5, max: 14.5, decimals: 1, behaviour: steady(0.05) },
    note: "Landing an overhauled hydraulic pump on Kestrel Lift 3000",
  },
  {
    id: "SV-01",
    name: "Service van 1",
    type: "van",
    typeLabel: "Service van",
    bayId: "quay",
    pos: { x: 2.4, y: 6.55 },
    status: "running",
    utilisation: 72,
    health: 90,
    lastService: "2026-10-06",
    metric: { label: "Fuel", unit: "%", value: 58, min: 57, max: 59, decimals: 0, behaviour: steady(0.1) },
    note: "Tools and liners out to Selat Tempest, berth 1",
  },
  {
    id: "SV-02",
    name: "Service van 2",
    type: "van",
    typeLabel: "Service van",
    bayId: "quay",
    pos: { x: 9.4, y: 6.55 },
    status: "idle",
    utilisation: 9,
    health: 94,
    lastService: "2026-09-12",
    metric: { label: "Fuel", unit: "%", value: 34, min: 0, max: 100, decimals: 0, behaviour: steady(0) },
    note: "Back from Tuas anchorage, restocking tools",
  },
];

/* -------------------------------------------------------------------------- */
/* Vessels                                                                     */
/* -------------------------------------------------------------------------- */

export type VesselType = "AHTS" | "Crane barge" | "PSV" | "Tug" | "Jack-up rig";

export interface Vessel {
  id: string;
  name: string;
  type: VesselType;
  location: string;
  /** The machinery job on board. */
  job: string;
  progress: number;
  /** Progress gained per tick while live. */
  rate: number;
  /** Footprint on the map (world units). Bow points to +x. */
  map: { x: number; y: number; length: number; beam: number };
}

export const vessels: Vessel[] = [
  {
    id: "v1",
    name: "Selat Tempest",
    type: "AHTS",
    location: "Berth 1",
    job: "Main engine unit 3 overhaul, piston and liner renewal",
    progress: 64,
    rate: 0.06,
    map: { x: 0.5, y: 7.35, length: 3.6, beam: 1.0 },
  },
  {
    id: "v2",
    name: "Kestrel Lift 3000",
    type: "Crane barge",
    location: "Berth 2",
    job: "Deck crane hydraulic pump and slewing gearbox",
    progress: 82,
    rate: 0.04,
    map: { x: 4.6, y: 7.3, length: 3.4, beam: 1.5 },
  },
  {
    id: "v3",
    name: "Pulau Mariner",
    type: "PSV",
    location: "Berth 3",
    job: "Turbocharger A and B overhaul, rotors rebalanced",
    progress: 41,
    rate: 0.09,
    map: { x: 8.6, y: 7.35, length: 3.2, beam: 0.95 },
  },
  {
    id: "v4",
    name: "Lion Harbour 7",
    type: "Tug",
    location: "Outer berth",
    job: "Port main engine overhaul, run-in on our test bench",
    progress: 86,
    rate: 0.04,
    map: { x: 1.4, y: 9.6, length: 1.6, beam: 0.7 },
  },
  {
    id: "v5",
    name: "Meridian Endeavour",
    type: "Jack-up rig",
    location: "Tuas anchorage",
    job: "DG2 major overhaul and alternator alignment",
    progress: 7,
    rate: 0.03,
    map: { x: 6.6, y: 9.0, length: 2.2, beam: 2.0 },
  },
];

/* -------------------------------------------------------------------------- */
/* Job board                                                                   */
/* -------------------------------------------------------------------------- */

export const jobStatuses = ["queued", "in progress", "trial run", "awaiting parts", "complete"] as const;
export type JobStatus = (typeof jobStatuses)[number];

export interface Job {
  no: string;
  clientType: string;
  task: string;
  lead: string;
  eta: string;
  status: JobStatus;
}

export const jobs: Job[] = [
  { no: "VMT-26-1043", clientType: "Ship operator", task: "Port main engine overhaul, Lion Harbour 7", lead: "RK", eta: "Today 16:30", status: "trial run" },
  { no: "VMT-26-1041", clientType: "Shipyard", task: "Deck crane hydraulic pump, Kestrel Lift 3000", lead: "AT", eta: "Today 15:00", status: "trial run" },
  { no: "VMT-26-1044", clientType: "Ship operator", task: "ME unit 3 piston and liner renewal, Selat Tempest", lead: "SN", eta: "Tomorrow 18:00", status: "in progress" },
  { no: "VMT-26-1046", clientType: "Ship manager", task: "Turbocharger A and B overhaul, Pulau Mariner", lead: "MH", eta: "Tomorrow 11:00", status: "in progress" },
  { no: "VMT-26-1039", clientType: "Ship manager", task: "FO purifier 1 overhaul, bowl and seals", lead: "DP", eta: "Wed 5 Nov", status: "awaiting parts" },
  { no: "VMT-26-1047", clientType: "Offshore operator", task: "DG2 major overhaul, Meridian Endeavour", lead: "RK", eta: "Fri 7 Nov", status: "queued" },
  { no: "VMT-26-1048", clientType: "Shipyard", task: "Intermediate shaft bearing renewal", lead: "DP", eta: "Mon 10 Nov", status: "queued" },
  { no: "VMT-26-1036", clientType: "Ship operator", task: "FW cooling pump overhaul and test", lead: "SN", eta: "Done 09:40", status: "complete" },
];

/* -------------------------------------------------------------------------- */
/* Job log                                                                     */
/* -------------------------------------------------------------------------- */

export interface JobLogEntry {
  /** Day the job was closed, as shown. */
  closed: string;
  report: string;
  vessel: string;
  machinery: string;
  /** Service category, a slug from `services` in content/company.ts. */
  service: ServiceSlug;
  hours: number;
  result: "completed" | "follow-up";
  remark?: string;
}

export const jobLog: JobLogEntry[] = [
  { closed: "31 Oct", report: "SR-26-0418", vessel: "Selat Tempest", machinery: "ME unit 2", service: "main-engine-overhaul", hours: 46, result: "completed" },
  { closed: "31 Oct", report: "SR-26-0417", vessel: "Pulau Mariner", machinery: "FO purifier 2", service: "pumps-compressors-purifiers", hours: 14, result: "completed" },
  { closed: "30 Oct", report: "SR-26-0416", vessel: "Kestrel Lift 3000", machinery: "Anchor windlass brake", service: "deck-machinery-hydraulics", hours: 9, result: "follow-up", remark: "Brake lining past its wear limit, new lining on order" },
  { closed: "30 Oct", report: "SR-26-0415", vessel: "Lion Harbour 7", machinery: "Stbd reduction gearbox", service: "shafting-gearboxes", hours: 22, result: "completed" },
  { closed: "29 Oct", report: "SR-26-0414", vessel: "Meridian Endeavour", machinery: "DG3 top overhaul", service: "auxiliary-engines-generators", hours: 38, result: "completed" },
  { closed: "29 Oct", report: "SR-26-0413", vessel: "Selat Tempest", machinery: "ME turbocharger", service: "turbocharger-overhaul", hours: 18, result: "completed" },
  { closed: "28 Oct", report: "SR-26-0412", vessel: "Jurong Pioneer", machinery: "Starting air compressor 2", service: "pumps-compressors-purifiers", hours: 11, result: "completed" },
  { closed: "28 Oct", report: "SR-26-0411", vessel: "Sentosa Wave", machinery: "Intermediate shaft bearing", service: "shafting-gearboxes", hours: 16, result: "follow-up", remark: "Alignment to be rechecked after sea trial" },
  { closed: "27 Oct", report: "SR-26-0410", vessel: "Bukom Star", machinery: "DG1 major overhaul", service: "auxiliary-engines-generators", hours: 30, result: "completed" },
  { closed: "27 Oct", report: "SR-26-0409", vessel: "Raffles Carrier", machinery: "Mooring winch 2 hydraulic motor", service: "deck-machinery-hydraulics", hours: 12, result: "completed" },
  { closed: "26 Oct", report: "SR-26-0408", vessel: "Jurong Pioneer", machinery: "ME fuel injectors (×6)", service: "main-engine-overhaul", hours: 8, result: "completed" },
  { closed: "25 Oct", report: "SR-26-0407", vessel: "Bukom Star", machinery: "TC A rotor and bearings", service: "turbocharger-overhaul", hours: 20, result: "follow-up", remark: "Nozzle ring cracked, replacement quoted" },
];

/* -------------------------------------------------------------------------- */
/* Crew, weather, safety                                                       */
/* -------------------------------------------------------------------------- */

export interface CrewMember {
  initials: string;
  role: string;
  area: string;
}

export const shift = { name: "Day shift", from: "07:00", to: "19:00" } as const;

export const crew: CrewMember[] = [
  { initials: "RK", role: "Workshop supervisor", area: "Engine test bay" },
  { initials: "SN", role: "Service engineer", area: "Selat Tempest" },
  { initials: "DP", role: "Site supervisor", area: "Pulau Mariner" },
  { initials: "JL", role: "Service coordinator", area: "Office" },
  { initials: "FZ", role: "Diesel mechanic", area: "Engine test bay" },
  { initials: "NR", role: "Diesel mechanic", area: "Selat Tempest" },
  { initials: "WT", role: "Diesel mechanic", area: "Selat Tempest" },
  { initials: "MH", role: "Turbo technician", area: "Turbo shop" },
  { initials: "AT", role: "Fitter", area: "Kestrel Lift 3000" },
  { initials: "HY", role: "Fitter", area: "Fitting bay" },
  { initials: "BS", role: "Machinist", area: "Machine shop" },
  { initials: "PG", role: "Machinist", area: "Machine shop" },
  { initials: "KV", role: "Crane operator", area: "Quay" },
  { initials: "LC", role: "Safety coordinator", area: "Workshop" },
];

export const weather = {
  place: "Tuas, Singapore",
  tempC: 31,
  feelsC: 37,
  humidity: 78,
  wind: { dir: "SW", knots: 9, gust: 14 },
  sea: "Slight, 0.4 m",
  visibilityKm: 10,
  lightning: "Low" as "Low" | "Moderate" | "High",
  /** Tide model for the day (hours, local time). */
  tide: { highAt: 15.7, highM: 2.9, lowM: 0.6, periodH: 12.42 },
} as const;

export const safety = {
  daysWithoutLti: 412,
  permitsOpen: 6,
  toolboxTalk: "07:15, isolating machinery before opening it up",
  nearMissesThisMonth: 1,
} as const;
