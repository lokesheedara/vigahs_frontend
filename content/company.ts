/**
 * Real company content for Vigahs Technologies Pte Ltd.
 * Source: https://www.vigahs.com.sg/ (fetched 2026-10-28), wording cleaned for grammar.
 *
 * IMPORTANT: the live site still presents Vigahs as a rigging & load-testing company,
 * but the client confirmed (2026-11-02) that Vigahs does NOT do load testing: it is a
 * ship mechanic company working on machinery INSIDE the vessel (engine room, deck
 * machinery). Company facts (address, phones, history, presence, clients) follow the
 * site; the service list below is drafted for engine-room work and needs client review.
 *
 * Site template leftovers that must NOT be used: "241, North street, NY",
 * "+1 123 5468 369", "support@domain.com".
 */

const BASE = "https://www.vigahs.com.sg";

export const company = {
  name: "Vigahs",
  legalName: "Vigahs Technologies Pte Ltd",
  tagline: "Engine-room and shipboard machinery repair for the marine, offshore and oil & gas industries.",
  shortDescription:
    "Vigahs Technologies is a Singapore team of ship mechanics who overhaul and repair the machinery inside a vessel: main and auxiliary engines, turbochargers, pumps, shafting and deck machinery.",
  longDescription: [
    "Established in 2005, Vigahs Technologies Pte Ltd is a team of marine mechanics with extensive expertise and comprehensive knowledge of shipboard machinery, working mainly for the marine and oil and gas industries, both alongside and offshore.",
    "Our clients include shipyards, ship owners and operators, oil and gas companies and government agencies. We serve Singapore, Malaysia, Indonesia and Thailand, and have extended our work into Korea and China.",
    "Our crews work inside the hull: they open up engines, turbochargers, pumps and gearboxes, measure and recondition what is worn, and put the machinery back to work, on board or at our workshop in Tuas.",
    "Our culture is built on professionalism, innovation and service, and our staff turnover is among the lowest in the industry.",
  ],
  foundedYear: 2005,
  location: "Singapore",
  address: {
    line1: "52 Tuas Crescent",
    city: "Singapore",
    postalCode: "638731",
    country: "Singapore",
    full: "52 Tuas Crescent, Singapore 638731",
    // mapUrl: not found on site (no map embed on contact page)
  },
  phones: ["+65 9650 6646", "+65 9820 6764", "+65 6862 2774", "+65 6861 2347"],
  // Note: the Load Testing service page footer shows +65 6686 2280, which differs from the
  // numbers above (possible typo for 6862 2774). Verify with client before using.
  emails: ["sales@vigahs.com.sg"],
  hours: "Monday to Friday, 9am to 6pm. Closed Saturday and Sunday.", // sits in a block with template placeholders; verify
  availabilityNote: "Breakdown crews available 24/7 for urgent jobs.", // site states 24/7 for urgent jobs
  presence: ["Singapore", "Malaysia", "Indonesia", "India", "Thailand", "Myanmar", "Bangladesh", "UAE"],
  socials: {
    facebook: "https://www.facebook.com/profile.php?id=61560058186848",
    linkedin: "https://www.linkedin.com/in/vigahs-marine/",
    // instagram, youtube, x: not found on site
  },
  website: BASE,
  // registration / UEN: not found on site
} as const;

/**
 * Engine-room services. Drafted 2026-11-02 after the client confirmed Vigahs works on
 * machinery inside the ship and does not do load testing. Scope lines are typical of
 * a ship mechanic workshop and must be checked with the client before launch.
 */
export const services = [
  {
    slug: "main-engine-overhaul",
    title: "Main Engine Overhaul",
    summary:
      "Planned and breakdown overhauls of two- and four-stroke main engines, from a single unit to a full decarbonisation.",
    description:
      "Our mechanics open up main engines on board, measure every wearing part against the maker's limits and recondition or renew what is out. Work covers cylinder heads, pistons, liners, bearings and the running gear, with crankshaft deflections and clearances recorded before and after, and a run-in before the engine is handed back.",
    capabilities: [
      "Unit overhauls and full decarbonisation",
      "Cylinder head, exhaust valve and fuel injector overhaul",
      "Piston, ring and cylinder liner renewal, with liner calibration",
      "Main, crankpin and crosshead bearing inspection and renewal",
      "Crankshaft deflection readings and alignment checks",
      "Camshaft, fuel pump and governor overhaul",
      "Measurement records against maker's limits for each unit",
      "Run-in and handover report",
    ],
  },
  {
    slug: "auxiliary-engines-generators",
    title: "Auxiliary Engines & Generators",
    summary:
      "Overhaul of diesel generator sets and auxiliary engines, so the ship keeps its power while the work is done.",
    description:
      "Generator engines run around the clock, so we plan work unit by unit to keep the switchboard supplied. We overhaul the engine top and bottom ends, attached pumps and coolers, and check the alternator coupling and alignment before the set goes back on the switchboard.",
    capabilities: [
      "Top and major overhauls by running hours",
      "Cylinder heads, valves, pistons and liners",
      "Bearings, crankshaft and connecting rods",
      "Attached lube oil, fuel and cooling water pumps",
      "Coolers and heat exchanger cleaning",
      "Coupling and alternator alignment",
      "Trial run after overhaul with readings logged",
    ],
  },
  {
    slug: "turbocharger-overhaul",
    title: "Turbocharger Overhaul",
    summary:
      "Turbochargers stripped, cleaned, inspected and rebuilt, with rotor checks and clearances recorded.",
    description:
      "We remove and strip turbochargers on board or bring them to the workshop, clean the gas and air sides, inspect the rotor, nozzle ring and bearings, and rebuild to the maker's clearances. Each unit comes back with a report of what was found and what was renewed.",
    capabilities: [
      "Complete strip-down, cleaning and inspection",
      "Rotor, blades and nozzle ring inspection",
      "Bearing and seal renewal",
      "Clearance and run-out measurements",
      "Compressor and turbine housing cleaning",
      "On-board or workshop overhaul",
    ],
  },
  {
    slug: "pumps-compressors-purifiers",
    title: "Pumps, Compressors & Purifiers",
    summary:
      "Engine-room auxiliaries overhauled: pumps, air compressors, separators, coolers and valves.",
    description:
      "The auxiliaries keep the main plant alive. We overhaul centrifugal, screw and gear pumps, starting air compressors and fuel and lube oil purifiers, clean coolers and heat exchangers and recondition valves, renewing seals, bearings and wear rings as needed.",
    capabilities: [
      "Centrifugal, screw and gear pump overhaul",
      "Mechanical seal, bearing and wear ring renewal",
      "Starting air and service air compressor overhaul",
      "Fuel and lube oil purifier (separator) overhaul",
      "Plate and shell-and-tube cooler cleaning",
      "Valve reconditioning and lapping",
    ],
  },
  {
    slug: "shafting-gearboxes",
    title: "Shafting & Gearboxes",
    summary:
      "Intermediate shafting, couplings and reduction gearboxes inspected, repaired and realigned.",
    description:
      "We inspect and repair the drive line inside the hull, from the engine coupling through the reduction gearbox to the intermediate shaft and its bearings. Alignment is measured and corrected, and gear teeth, bearings and couplings are checked and renewed where worn.",
    capabilities: [
      "Reduction gearbox inspection and overhaul",
      "Intermediate shaft bearing renewal",
      "Flexible and rigid coupling inspection",
      "Shaft and engine alignment",
      "Gear tooth contact checks",
      "Clutch and thrust bearing work",
    ],
  },
  {
    slug: "deck-machinery-hydraulics",
    title: "Deck Machinery & Hydraulics",
    summary:
      "Winches, windlasses, capstans, cranes and their hydraulic systems repaired on board.",
    description:
      "We repair the shipboard machinery outside the engine room too: mooring winches, anchor windlasses, capstans and deck cranes, together with their hydraulic power packs, motors, valves and piping, then function-test them with the crew.",
    capabilities: [
      "Mooring winch and anchor windlass overhaul",
      "Capstan and tugger winch repair",
      "Deck crane mechanical repair",
      "Hydraulic pump, motor and valve overhaul",
      "Hydraulic piping and hose renewal",
      "Brake and clutch inspection",
      "Function test with the crew",
    ],
  },
] as const;

export const industries = [
  "Ship owners and managers",
  "Shipyards and ship repair",
  "Offshore support vessels",
  "Oil & gas (offshore)",
  "Tugs and harbour craft",
  "Ports and terminals",
  "Government agencies",
] as const;

// Clients described on site: shipyards, ship owners and operators, oil & gas companies, government agencies.
export const clientTypes = [
  "Shipyards",
  "Ship owners and operators",
  "Oil and gas companies",
  "Government agencies",
] as const;

// Names inferred from client-logo filenames on /our-clients/ (the page has no text names).
// A further 7 logos have generic filenames and could not be identified.
export const clients = [
  "Star Cruises",
  "Paxocean",
  "Boskalis",
  "Maersk",
  "Swire Pacific Offshore",
  "Dynamac",
  "ASL Marine Holdings",
] as const;

export const clientLogoUrls = [
  `${BASE}/wp-content/uploads/2024/04/Star_cruises_logo.svg.png`,
  `${BASE}/wp-content/uploads/2024/04/paxocean_logo.jpeg`,
  `${BASE}/wp-content/uploads/2024/04/members-boskalis-logo.jpg`,
  `${BASE}/wp-content/uploads/2024/04/maersk-group9285.jpg`,
  `${BASE}/wp-content/uploads/2024/04/logo_swire-pacifico-offshore.png`,
  `${BASE}/wp-content/uploads/2024/04/dynamac-logo.jpg`,
  `${BASE}/wp-content/uploads/2024/04/ASL-Marine-Holdings.png`,
  // unidentified logos:
  `${BASE}/wp-content/uploads/2024/04/unnamed.jpg`,
  `${BASE}/wp-content/uploads/2024/04/images.png`,
  `${BASE}/wp-content/uploads/2024/04/images.jpeg`,
  `${BASE}/wp-content/uploads/2024/04/images-12.jpeg`,
  `${BASE}/wp-content/uploads/2024/04/images-1.png`,
  `${BASE}/wp-content/uploads/2024/04/1631315781650.jpeg`,
  `${BASE}/wp-content/uploads/2024/04/6853.png`,
] as const;

// stats: the home page has four counters (years of experience, satisfied clients,
// countries of presence, employees globally) but all render "0 +" (unpopulated), so no real numbers are published.
// Only verifiable numbers from body text:
export const facts = {
  foundedYear: 2005,
  countriesOfPresence: 8,
} as const;

export const values = [
  "Quality",
  "Innovation",
  "Integrated solutions",
  "Integrity",
  "Professionalism",
] as const;

export const whyChooseUs = [
  "Experienced marine mechanics who work to the engine maker's limits",
  "Work done on board, alongside or at anchor, to keep off-hire short",
  "Measurement records and a written report for every job",
  "24/7 availability for breakdowns and urgent jobs",
  "Free quotes and prompt reporting",
  "Staff turnover among the lowest in the industry",
] as const;

/** Typical jobs per service, shown as "Recent work" on each service page. Sample titles. */
export const projects = [
  { title: "Main engine unit overhaul, six units", category: "main-engine-overhaul" },
  { title: "Crankshaft deflection and main bearing renewal", category: "main-engine-overhaul" },
  { title: "Generator engine major overhaul", category: "auxiliary-engines-generators" },
  { title: "Turbocharger strip, clean and rebuild", category: "turbocharger-overhaul" },
  { title: "Fuel oil purifier overhaul", category: "pumps-compressors-purifiers" },
  { title: "Starting air compressor overhaul", category: "pumps-compressors-purifiers" },
  { title: "Reduction gearbox inspection and realignment", category: "shafting-gearboxes" },
  { title: "Mooring winch and windlass overhaul", category: "deck-machinery-hydraulics" },
] as const;
