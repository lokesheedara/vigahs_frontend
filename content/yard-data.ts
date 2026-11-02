/**
 * SAMPLE DATA for the public "Live yard" showcase at /yard.
 *
 * Everything here is illustrative: equipment IDs, vessels, jobs, crew initials,
 * test results and conditions are invented to demonstrate what the yard
 * dashboard looks like. Vessel names are fictional; clients are described by
 * type only. Nothing in this file is a real record and the UI must always show
 * the "Sample data for demonstration" note next to it.
 *
 * Initial values are fixed (or come from a seeded generator) so server and
 * client render the same markup; live ticking starts on the client.
 */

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
  { id: "workshop", name: "Workshop and gear store", kind: "building", x: 0.4, y: 0.4, w: 3.0, d: 2.2, h: 1.35 },
  { id: "bay-a", name: "Test bay A", kind: "pad", x: 4.0, y: 0.4, w: 4.0, d: 2.8, h: 0.14 },
  { id: "spooling", name: "Spooling shed", kind: "building", x: 8.7, y: 0.4, w: 2.9, d: 2.4, h: 1.1 },
  { id: "plant", name: "Plant room", kind: "building", x: 0.4, y: 3.3, w: 2.0, d: 1.7, h: 0.8 },
  { id: "hydraulic", name: "Hydraulic test bed", kind: "pad", x: 3.1, y: 3.7, w: 3.1, d: 1.9, h: 0.32 },
  { id: "bay-b", name: "Test bay B (water bags)", kind: "pad", x: 7.0, y: 3.5, w: 4.6, d: 2.3, h: 0.14 },
  { id: "quay", name: "Quay apron", kind: "quay", x: 0, y: 6.2, w: 12, d: 0.8, h: 0.08 },
];

/* -------------------------------------------------------------------------- */
/* Machines                                                                    */
/* -------------------------------------------------------------------------- */

export type MachineType =
  | "load-cell"
  | "water-bag"
  | "hydraulic-bed"
  | "spooler"
  | "crane"
  | "winch"
  | "generator"
  | "compressor";

/** How a reading moves while the machine is working. */
export type MetricBehaviour =
  | { kind: "steady"; jitter: number }
  | { kind: "climb"; rate: number }
  | { kind: "proof-cycle" };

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

/* --- The featured proof test on the 1,500 t load cell ---------------------- */

export const featuredTest = {
  machineId: "LC-1500",
  item: "Spreader beam SB-1200",
  vessel: "Kestrel Lift 3000",
  swl: 1200,
  proof: 1320,
  capacity: 1500,
} as const;

/** One proof-test cycle, in ticks. Stages are ramps and holds. */
const PROOF_STAGES: { to: number; ticks: number; label: string }[] = [
  { to: 0.25, ticks: 8, label: "Ramping to 25% of SWL" },
  { to: 0.25, ticks: 6, label: "Holding 25% of SWL" },
  { to: 0.5, ticks: 6, label: "Ramping to 50% of SWL" },
  { to: 0.5, ticks: 6, label: "Holding 50% of SWL" },
  { to: 0.75, ticks: 6, label: "Ramping to 75% of SWL" },
  { to: 0.75, ticks: 6, label: "Holding 75% of SWL" },
  { to: 1, ticks: 6, label: "Ramping to SWL" },
  { to: 1, ticks: 6, label: "Holding at SWL" },
  { to: 1.1, ticks: 6, label: "Ramping to proof load" },
  { to: 1.1, ticks: 26, label: "Holding proof load" },
  { to: 0, ticks: 10, label: "Releasing load" },
  { to: 0, ticks: 8, label: "Unloaded, zero check" },
];

export const PROOF_CYCLE_TICKS = PROOF_STAGES.reduce((sum, s) => sum + s.ticks, 0);

/** Target load (tonnes) and stage for a tick within the proof cycle. */
export function proofTarget(tick: number): { target: number; label: string; stage: number } {
  const t = ((tick % PROOF_CYCLE_TICKS) + PROOF_CYCLE_TICKS) % PROOF_CYCLE_TICKS;
  let start = 0;
  let from = 0;
  for (let i = 0; i < PROOF_STAGES.length; i++) {
    const s = PROOF_STAGES[i];
    if (t < start + s.ticks) {
      const k = (t - start + 1) / s.ticks;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const frac = from + (s.to - from) * eased;
      return { target: frac * featuredTest.swl, label: s.label, stage: i };
    }
    start += s.ticks;
    from = s.to;
  }
  return { target: 0, label: PROOF_STAGES[PROOF_STAGES.length - 1].label, stage: PROOF_STAGES.length - 1 };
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

/** Number of points kept in the load-cell trace. */
export const TRACE_LENGTH = 72;
/** The tick the page opens on: mid-way through the proof hold. */
export const START_TICK = 66;

export const initialTrace: number[] = (() => {
  const rand = seeded(1500);
  const out: number[] = [];
  for (let i = START_TICK - TRACE_LENGTH + 1; i <= START_TICK; i++) {
    const { target } = proofTarget(i);
    out.push(Math.max(0, target + (rand() - 0.5) * 2.4));
  }
  return out;
})();

export const machines: Machine[] = [
  {
    id: "LC-1500",
    name: "Load cell 1,500 t",
    type: "load-cell",
    typeLabel: "Load cell",
    bayId: "bay-a",
    pos: { x: 6.9, y: 1.9 },
    status: "testing",
    utilisation: 88,
    health: 97,
    lastService: "2026-09-14",
    metric: {
      label: "Load",
      unit: "t",
      value: initialTrace[initialTrace.length - 1],
      min: 0,
      max: 1500,
      decimals: 1,
      behaviour: { kind: "proof-cycle" },
    },
    note: "Proof test of spreader beam SB-1200",
  },
  {
    id: "LC-1000",
    name: "Load cell 1,000 t",
    type: "load-cell",
    typeLabel: "Load cell",
    bayId: "bay-a",
    pos: { x: 5.0, y: 1.2 },
    status: "running",
    utilisation: 64,
    health: 94,
    lastService: "2026-08-02",
    metric: { label: "Load", unit: "t", value: 412.6, min: 380, max: 440, decimals: 1, behaviour: steady(1.2) },
    note: "Bollard pull reference, quay side",
  },
  {
    id: "LC-500",
    name: "Load cell 500 t",
    type: "load-cell",
    typeLabel: "Load cell",
    bayId: "hydraulic",
    pos: { x: 3.9, y: 4.6 },
    status: "testing",
    utilisation: 71,
    health: 92,
    lastService: "2026-07-21",
    metric: { label: "Load", unit: "t", value: 248.3, min: 240, max: 256, decimals: 1, behaviour: steady(0.8) },
    note: "Pad-eye proof, 2× SWL hold",
  },
  {
    id: "HTB-01",
    name: "Hydraulic test bed 600 t",
    type: "hydraulic-bed",
    typeLabel: "Hydraulic test bed",
    bayId: "hydraulic",
    pos: { x: 5.5, y: 4.4 },
    status: "testing",
    utilisation: 76,
    health: 89,
    lastService: "2026-06-30",
    metric: { label: "Ram pressure", unit: "bar", value: 412, min: 400, max: 425, decimals: 0, behaviour: steady(2.5) },
    secondary: { label: "Ram stroke", unit: "mm", value: 38.2, min: 37, max: 40, decimals: 1, behaviour: steady(0.2) },
    note: "Shackle batch proof, 2× WLL",
  },
  {
    id: "WB-50A",
    name: "Water-bag set 4 × 50 t",
    type: "water-bag",
    typeLabel: "Water-bag test set",
    bayId: "bay-b",
    pos: { x: 8.0, y: 4.4 },
    status: "testing",
    utilisation: 82,
    health: 95,
    lastService: "2026-09-03",
    metric: { label: "Fill", unit: "%", value: 71.4, min: 0, max: 100, decimals: 1, behaviour: climb(0.35) },
    secondary: { label: "Water weight", unit: "t", value: 142.8, min: 0, max: 200, decimals: 1, behaviour: climb(0.7) },
    note: "Davit load test, Selat Tempest",
  },
  {
    id: "WB-35B",
    name: "Water-bag 35 t",
    type: "water-bag",
    typeLabel: "Water-bag test set",
    bayId: "bay-b",
    pos: { x: 9.6, y: 5.0 },
    status: "running",
    utilisation: 58,
    health: 91,
    lastService: "2026-08-19",
    metric: { label: "Fill", unit: "%", value: 36.0, min: 0, max: 100, decimals: 1, behaviour: climb(0.5) },
    note: "Filling for crane overload test",
  },
  {
    id: "WB-10C",
    name: "Water-bag 10 t",
    type: "water-bag",
    typeLabel: "Water-bag test set",
    bayId: "bay-b",
    pos: { x: 10.9, y: 4.1 },
    status: "idle",
    utilisation: 12,
    health: 96,
    lastService: "2026-10-06",
    metric: { label: "Fill", unit: "%", value: 0, min: 0, max: 100, decimals: 1, behaviour: steady(0) },
    note: "Drained and folded, ready for hire",
  },
  {
    id: "SP-02",
    name: "Wire-rope spooler, hydraulic",
    type: "spooler",
    typeLabel: "Wire-rope spooling machine",
    bayId: "spooling",
    pos: { x: 10.4, y: 1.5 },
    status: "running",
    utilisation: 79,
    health: 90,
    lastService: "2026-09-22",
    metric: { label: "Spooled", unit: "m", value: 986, min: 0, max: 2400, decimals: 0, behaviour: climb(2.6) },
    secondary: { label: "Back tension", unit: "kN", value: 18.4, min: 17, max: 20, decimals: 1, behaviour: steady(0.3) },
    note: "Ø48 mm rope onto anchor winch drum",
  },
  {
    id: "SP-01",
    name: "Cable and hose spooler",
    type: "spooler",
    typeLabel: "Cable and hose spooler",
    bayId: "spooling",
    pos: { x: 9.2, y: 2.3 },
    status: "maintenance",
    utilisation: 0,
    health: 68,
    lastService: "2026-10-27",
    metric: { label: "Spooled", unit: "m", value: 0, min: 0, max: 1200, decimals: 0, behaviour: steady(0) },
    note: "Level-wind gearbox seal replacement",
  },
  {
    id: "MC-01",
    name: "Mobile crane 100 t",
    type: "crane",
    typeLabel: "Mobile crane",
    bayId: "quay",
    pos: { x: 5.6, y: 6.55 },
    status: "running",
    utilisation: 67,
    health: 93,
    lastService: "2026-08-28",
    metric: { label: "Hook load", unit: "t", value: 22.4, min: 20, max: 25, decimals: 1, behaviour: steady(0.4) },
    secondary: { label: "Radius", unit: "m", value: 14.0, min: 13.5, max: 14.5, decimals: 1, behaviour: steady(0.05) },
    note: "Landing test weights at berth 2",
  },
  {
    id: "WN-01",
    name: "Tugger winch 10 t",
    type: "winch",
    typeLabel: "Winch",
    bayId: "quay",
    pos: { x: 2.4, y: 6.55 },
    status: "running",
    utilisation: 44,
    health: 88,
    lastService: "2026-07-09",
    metric: { label: "Line pull", unit: "t", value: 6.2, min: 5.5, max: 7, decimals: 1, behaviour: steady(0.15) },
    note: "Hauling sling bundle to berth 1",
  },
  {
    id: "WN-02",
    name: "Test winch 30 t",
    type: "winch",
    typeLabel: "Winch",
    bayId: "quay",
    pos: { x: 9.4, y: 6.55 },
    status: "idle",
    utilisation: 9,
    health: 94,
    lastService: "2026-09-30",
    metric: { label: "Line pull", unit: "t", value: 0, min: 0, max: 30, decimals: 1, behaviour: steady(0) },
    note: "Standing by for bollard test",
  },
  {
    id: "GS-01",
    name: "Generator set 500 kVA",
    type: "generator",
    typeLabel: "Generator set",
    bayId: "plant",
    pos: { x: 1.0, y: 4.2 },
    status: "running",
    utilisation: 62,
    health: 91,
    lastService: "2026-08-11",
    metric: { label: "Output", unit: "kW", value: 248, min: 230, max: 270, decimals: 0, behaviour: steady(3) },
    secondary: { label: "Fuel", unit: "%", value: 64, min: 60, max: 66, decimals: 0, behaviour: steady(0.1) },
    note: "Powering test bays A and B",
  },
  {
    id: "AC-02",
    name: "Air compressor 750 cfm",
    type: "compressor",
    typeLabel: "Air compressor",
    bayId: "plant",
    pos: { x: 1.9, y: 4.6 },
    status: "alarm",
    utilisation: 31,
    health: 54,
    lastService: "2026-05-17",
    metric: { label: "Discharge temp", unit: "°C", value: 112, min: 108, max: 116, decimals: 0, behaviour: steady(0.8) },
    note: "High discharge temperature, crew notified",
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
    job: "Lifeboat davit load test, 2.2× SWL",
    progress: 64,
    rate: 0.06,
    map: { x: 0.5, y: 7.35, length: 3.6, beam: 1.0 },
  },
  {
    id: "v2",
    name: "Kestrel Lift 3000",
    type: "Crane barge",
    location: "Berth 2",
    job: "Spreader beam proof test, 1,320 t",
    progress: 82,
    rate: 0.04,
    map: { x: 4.6, y: 7.3, length: 3.4, beam: 1.5 },
  },
  {
    id: "v3",
    name: "Pulau Mariner",
    type: "PSV",
    location: "Berth 3",
    job: "Wire-rope spooling, 2,400 m to anchor winch",
    progress: 41,
    rate: 0.09,
    map: { x: 8.6, y: 7.35, length: 3.2, beam: 0.95 },
  },
  {
    id: "v4",
    name: "Lion Harbour 7",
    type: "Tug",
    location: "Outer berth",
    job: "Towing pad-eye and bollard load test",
    progress: 18,
    rate: 0.08,
    map: { x: 1.4, y: 9.6, length: 1.6, beam: 0.7 },
  },
  {
    id: "v5",
    name: "Meridian Endeavour",
    type: "Jack-up rig",
    location: "Tuas anchorage",
    job: "Pedestal crane overload test, water bags",
    progress: 7,
    rate: 0.03,
    map: { x: 6.6, y: 9.0, length: 2.2, beam: 2.0 },
  },
];

/* -------------------------------------------------------------------------- */
/* Job board                                                                   */
/* -------------------------------------------------------------------------- */

export const jobStatuses = ["queued", "in progress", "testing", "awaiting certificate", "complete"] as const;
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
  { no: "VMT-26-1043", clientType: "Shipyard", task: "Spreader beam proof test, 1,320 t", lead: "RK", eta: "Today 16:30", status: "testing" },
  { no: "VMT-26-1044", clientType: "Ship operator", task: "Davit and lifeboat load test", lead: "SN", eta: "Today 18:00", status: "testing" },
  { no: "VMT-26-1046", clientType: "Ship operator", task: "Wire-rope spooling, anchor winch", lead: "MH", eta: "Tomorrow 11:00", status: "in progress" },
  { no: "VMT-26-1041", clientType: "Oil and gas company", task: "Pad-eye proof test, 12 points", lead: "AT", eta: "Today 15:00", status: "in progress" },
  { no: "VMT-26-1039", clientType: "Government agency", task: "MOM certification, chain blocks", lead: "JL", eta: "Today 14:00", status: "awaiting certificate" },
  { no: "VMT-26-1047", clientType: "Shipyard", task: "Pedestal crane overload test", lead: "RK", eta: "Fri 31 Oct", status: "queued" },
  { no: "VMT-26-1048", clientType: "Oil and gas company", task: "Water-bag hire, 4 × 50 t", lead: "DP", eta: "Mon 3 Nov", status: "queued" },
  { no: "VMT-26-1036", clientType: "Shipyard", task: "Bollard pull test, berth 4", lead: "SN", eta: "Done 09:40", status: "complete" },
];

/* -------------------------------------------------------------------------- */
/* Load-test log                                                               */
/* -------------------------------------------------------------------------- */

export interface LoadTest {
  time: string;
  cert: string;
  item: string;
  swl: number;
  proof: number;
  result: "pass" | "fail";
  certificate: "issued" | "pending" | "withheld";
  remark?: string;
}

export const loadTests: LoadTest[] = [
  { time: "13:52", cert: "LT-26-3318", item: "Shackle batch, 55 t WLL (×6)", swl: 55, proof: 110, result: "pass", certificate: "pending" },
  { time: "13:10", cert: "LT-26-3317", item: "Wire-rope sling, 12 t", swl: 12, proof: 24, result: "pass", certificate: "issued" },
  { time: "12:41", cert: "LT-26-3316", item: "Pad eye PE-07", swl: 25, proof: 50, result: "fail", certificate: "withheld", remark: "Weld indication on MPI after proof" },
  { time: "12:05", cert: "LT-26-3315", item: "Pad eye PE-06", swl: 25, proof: 50, result: "pass", certificate: "issued" },
  { time: "11:28", cert: "LT-26-3314", item: "Chain block, 5 t", swl: 5, proof: 7.5, result: "pass", certificate: "issued" },
  { time: "10:56", cert: "LT-26-3313", item: "Chain block, 10 t", swl: 10, proof: 15, result: "pass", certificate: "issued" },
  { time: "10:14", cert: "LT-26-3312", item: "Spreader beam, 50 t", swl: 50, proof: 61.6, result: "pass", certificate: "issued" },
  { time: "09:40", cert: "LT-26-3311", item: "Quay bollard B4", swl: 60, proof: 75, result: "pass", certificate: "issued" },
  { time: "09:02", cert: "LT-26-3310", item: "Cargo block, 35 t", swl: 35, proof: 59.7, result: "pass", certificate: "issued" },
  { time: "08:31", cert: "LT-26-3309", item: "Lever block, 3.2 t", swl: 3.2, proof: 4.8, result: "fail", certificate: "withheld", remark: "Pawl slip under proof load" },
  { time: "08:04", cert: "LT-26-3308", item: "Webbing sling, 8 t", swl: 8, proof: 16, result: "pass", certificate: "issued" },
  { time: "07:38", cert: "LT-26-3307", item: "Lifting frame, 20 t", swl: 20, proof: 40, result: "pass", certificate: "issued" },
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
  { initials: "RK", role: "Lifting supervisor", area: "Test bay A" },
  { initials: "SN", role: "Load test engineer", area: "Berth 1" },
  { initials: "AT", role: "Load test engineer", area: "Hydraulic bed" },
  { initials: "MH", role: "Spooling technician", area: "Spooling shed" },
  { initials: "JL", role: "Certification officer", area: "Office" },
  { initials: "DP", role: "Rigging supervisor", area: "Quay" },
  { initials: "KV", role: "Crane operator", area: "Quay" },
  { initials: "BS", role: "Signalman", area: "Quay" },
  { initials: "FZ", role: "Rigger", area: "Test bay A" },
  { initials: "NR", role: "Rigger", area: "Test bay B" },
  { initials: "WT", role: "Rigger", area: "Berth 2" },
  { initials: "HY", role: "Rigger", area: "Berth 1" },
  { initials: "PG", role: "Mechanic", area: "Spooling shed" },
  { initials: "LC", role: "Safety coordinator", area: "Yard" },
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
  toolboxTalk: "07:15, lifting near the quay edge",
  nearMissesThisMonth: 1,
} as const;
