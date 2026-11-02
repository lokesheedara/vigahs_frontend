/**
 * Real company content for Vigahs Marine Technologies Pte Ltd.
 * Source: https://www.vigahs.com.sg/ (fetched 2026-10-28), wording cleaned for grammar.
 *
 * IMPORTANT: the live site presents Vigahs as a RIGGING & TESTING company
 * (load testing, certified lifting equipment, rigging, spooling, MOM certification),
 * not a general ship-mechanic / engineering workshop. Content below follows the site.
 *
 * Site template leftovers that must NOT be used: "241, North street, NY",
 * "+1 123 5468 369", "support@domain.com".
 */

const BASE = "https://www.vigahs.com.sg";

export const company = {
  name: "Vigahs",
  legalName: "Vigahs Marine Technologies Pte Ltd",
  tagline: "Rigging and testing solutions for the marine, offshore and oil & gas industries.",
  shortDescription:
    "Vigahs Marine Technologies is a Singapore team of specialists offering rigging and testing solutions, from load testing of up to 1,500 tons to certified lifting equipment, rigging, spooling and MOM certification.",
  longDescription: [
    "Established in 2005, Vigahs Marine Technologies Pte Ltd is a team of specialists with extensive expertise and comprehensive knowledge, offering rigging and testing solutions mainly to the marine oil and gas industry, both onshore and offshore.",
    "Our clients include shipyards, ship owners and operators, oil and gas companies and government agencies. We serve Singapore, Malaysia, Indonesia and Thailand, and have extended our work into Korea and China.",
    "We maintain a large inventory of equipment with load testing capacity of up to 1,500 tons, and we aim to expand that capability further.",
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
  availabilityNote: "Rigging crews and load testing available 24/7 for urgent jobs.", // stated on service pages
  presence: ["Singapore", "Malaysia", "Indonesia", "India", "Thailand", "Myanmar", "Bangladesh", "UAE"],
  socials: {
    facebook: "https://www.facebook.com/profile.php?id=61560058186848",
    linkedin: "https://www.linkedin.com/in/vigahs-marine/",
    // instagram, youtube, x: not found on site
  },
  website: BASE,
  // registration / UEN: not found on site
} as const;

export const services = [
  {
    slug: "load-testing-services",
    title: "Load Testing Services",
    sourceUrl: `${BASE}/service/load-testing-services-singapore/`,
    summary:
      "Static, dynamic, proof and overload testing of cranes, lifting gear and marine structures, with full test documentation.",
    description:
      "Load testing applies a calibrated load to equipment or structures to verify safe working load (SWL) ratings, uncover structural or mechanical faults and support MOM and WSH compliance, recertification and commissioning. Vigahs tests on site with mobile equipment to limit downtime, using calibrated load cells and certified test weights, and issues reports with load data, inspection results, photographs and calibration certificates.",
    capabilities: [
      "Static load testing (cranes, hoists, beams, davits, offshore platforms)",
      "Dynamic load testing (overhead cranes, winches, lifts)",
      "Proof load testing (shackles, hooks, lifting gear, slings)",
      "Overload testing under controlled conditions",
      "Testing of mobile, tower and overhead cranes",
      "Testing of davits and lifeboat systems",
      "Testing of hoists, winches, spreader bars and lifting frames",
      "Testing of beam clamps, chain blocks, slings, shackles, hooks and wire rope assemblies",
      "Hydraulic load cells, digital tensile monitoring and wireless monitoring",
      "Certified test weights (steel and water bags)",
      "Calibration following ISO 17025 for measurement traceability",
      "Test reports with load data, visual inspection, photos, calibration certificates and pass/fail analysis",
      "Mobile on-site service, 24/7 availability for urgent jobs, free quotes",
    ],
  },
  {
    slug: "supply-and-rental-of-certified-equipment",
    title: "Supply & Rental of Certified Equipment",
    sourceUrl: `${BASE}/service/equipment-rental/`,
    summary:
      "Certified test and lifting equipment available for purchase or hire.",
    description:
      "Vigahs supplies and rents certified lifting and testing equipment. Waterbags can be hired as water weights for proof and load testing projects, and load cells and load shackles are available across a wide capacity range, alongside a range of certified lifting gear and accessories.",
    capabilities: [
      "Individual waterbags, approx. 2 to 50 tonnes",
      "Load cells and load shackles, approx. 5 to 1,500 tonnes",
      "Lifting wires",
      "Grommet slings and cable-laid slings",
      "Webbing belts",
      "Chain blocks and lever blocks",
      "Other lifting gear and accessories",
      "Waterbag hire as water weights for proof and load testing",
    ],
  },
  {
    slug: "rigging-works",
    title: "Rigging Works",
    sourceUrl: `${BASE}/service/rigging-works/`,
    summary:
      "Certified riggers and supervisors, available around the clock, for safe lifting and heavy-load handling.",
    description:
      "Our team of certified riggers and supervisors plans and carries out lifts for oil and gas, marine, offshore, construction and industrial clients. Work covers load planning, equipment selection, sling configuration, load balancing, lift supervision, risk assessment and equipment inspection, with an emphasis on safety and regulatory compliance.",
    capabilities: [
      "Load planning and equipment selection",
      "Sling configuration and load balancing",
      "Crane rigging and lift supervision",
      "Pre-lift risk assessment and exclusion zones",
      "Lifting gear inspection (wear, corrosion, cracks, deformation, broken wires)",
      "Wire rope, chain and synthetic slings; shackles, hooks, turnbuckles, spreader beams, hoists",
      "Certified riggers and supervisors available 24/7",
    ],
  },
  {
    slug: "spooling-works",
    title: "Spooling Works",
    sourceUrl: `${BASE}/service/spooling-works/`,
    summary:
      "Hydraulic and electrical spooling machines for controlled spooling of wire rope, cable and hose, onshore and offshore.",
    description:
      "Vigahs provides cable, rope and hose spooling using hydraulic and electrical spoolers operated by trained technicians. Controlled speed and tension prevent crushed or kinked lines, uneven lay and premature wear. Jobs follow a site assessment, machine installation, controlled spooling and a final inspection and job report.",
    capabilities: [
      "Wire rope spooling for lifeboats, hoists, winches and cranes",
      "Hose spooling for hydraulic and pneumatic offshore hoses",
      "Cable spooling for power, data and umbilical cables",
      "Hydraulic and electrical spoolers (mobile or stationary)",
      "Onshore and offshore support",
      "WSH-compliant procedures and final inspection report",
    ],
  },
  {
    slug: "testing-facility",
    title: "Testing Facility",
    sourceUrl: `${BASE}/service/testing-facility/`,
    summary:
      "An in-house load testing facility able to test equipment across all load ranges.",
    description:
      "Vigahs operates its own load testing facility capable of testing equipment for all ranges of load. Shackles, wire ropes, blocks, webbing, winches and spreader bars are proof-tested in the yard and certified before they go back into service.",
    // Specific facility capacities are not published on the site beyond the company-wide figure of up to 1,500 tons.
    capabilities: [
      "Shackles",
      "Wire ropes",
      "Chain blocks and lever blocks",
      "Webbing belts",
      "Winches",
      "Spreader bars",
    ],
  },
  {
    slug: "third-party-mom-certification",
    title: "Third Party / MOM Certification",
    sourceUrl: `${BASE}/service/mom-certification/`,
    summary:
      "Third-party and Ministry of Manpower (MOM) certification for lifting gears, lifting appliances and lifting machineries.",
    description:
      "Vigahs provides third-party and MOM certification for lifting gears, lifting appliances and lifting machineries used in marine and related industries in Singapore. Inspections cover the equipment's condition, markings and test history, and certificates are issued for recertification and compliance with Singapore's workplace safety rules.",
    // The source site does not list specific standards or accreditation numbers on this page.
    capabilities: [
      "Lifting gears certification",
      "Lifting appliances certification",
      "Lifting machineries certification",
      "Recertification support",
    ],
  },
] as const;

export const industries = [
  "Oil & gas (onshore and offshore)",
  "Marine and shipyards",
  "Marine conversion",
  "Offshore",
  "Construction and civil engineering",
  "Heavy industry and manufacturing",
  "Ports and terminals",
  "Renewable energy",
  "Logistics",
  "Facility management and engineering services",
  "Government agencies",
] as const;

// Clients described on site: shipyards, ship owners and operators, oil & gas companies, government agencies.
export const clientTypes = [
  "Shipyards",
  "Ship owners and operators",
  "Oil and gas companies",
  "Government agencies",
] as const;

// vesselTypes: not found on site (only lifeboats/davits and "vessel fenders" are mentioned)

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

export const certifications = {
  // Named only as regulatory context / claims on service pages; no certificate numbers published.
  claims: [
    "MOM (Ministry of Manpower) third-party certification of lifting gears, appliances and machineries",
    "MOM- and ISO-certified technicians (claimed on load testing page)",
    "Calibration following ISO 17025 for measurement traceability",
    "WSH (Workplace Safety and Health) compliant procedures",
  ],
  // classSocieties: not found on site
  // certificate numbers / accreditation bodies: not found on site
} as const;

// stats: the home page has four counters (years of experience, satisfied clients,
// countries of presence, employees globally) but all render "0 +" (unpopulated), so no real numbers are published.
// Only verifiable numbers from body text:
export const facts = {
  foundedYear: 2005,
  maxLoadTestingCapacityTons: 1500,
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
  "MOM- and ISO-certified technicians",
  "Customised testing for specific equipment, industry and regulatory needs",
  "Mobile on-site service to reduce downtime",
  "24/7 availability for urgent jobs",
  "Free quotes and prompt reporting",
  "Large equipment inventory with load testing capacity of up to 1,500 tons",
  "Staff turnover among the lowest in the industry",
] as const;

export const projects = [
  { title: "Our Equipment", category: "spooling-works", url: `${BASE}/project/our-equipment/` },
  { title: "Lifting Gears Inspection", category: "spooling-works", url: `${BASE}/project/lifting-gears-inspection/` },
  { title: "Wire Rope Spooling", category: "spooling-works", url: `${BASE}/project/wire-rope-spooling/` },
  { title: "Renewal of Vessel Fenders", category: "spooling-works", url: `${BASE}/project/renewal-of-vessel-fenders/` },
  { title: "Load Test of Cargo Block", category: "load-test", url: `${BASE}/project/load-test-of-cargo-block/` },
  { title: "Load Test of Spreader Beam", category: "load-test", url: `${BASE}/project/load-test-of-spreader-beam/` },
  { title: "Load Test of Pad Eyes", category: "load-test" },
  { title: "Load Test of Bollards", category: "load-test" },
  { title: "Load Test using Counter Weight", category: "load-test" },
  { title: "Load Test of Lifeboat Davit / Life Boat", category: "load-test" },
  { title: "Load Test using Test Barge / Waterbags", category: "load-test" },
] as const;

export const blogPosts = [
  { title: "Singapore Load Test Explained", date: "2026-05-28", url: `${BASE}/singapore-load-test-heavy-lifting-safety/` },
  { title: "Expert Recertification in Singapore", date: "2024-11-16", url: `${BASE}/expert-recertification-in-singapore-by-vigahs-marine-technologies-pte-ltd/` },
  { title: "Reliable Loadcell Calibration Services for the Marine Industry", date: "2024-09-15", url: `${BASE}/loadcell-calibration-services-for-the-marine-industry/` },
] as const;

export const navigation = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/about-us/" },
  { label: "Our Clients", href: "/our-clients/" },
  { label: "Services", href: "/services/" },
  { label: "Gallery", href: "/projects/" },
  { label: "Blog", href: "/news/" },
  { label: "Contact us", href: "/contact-us/" },
] as const;

// Image notes: file content was not visually inspected; descriptions come from page context/filenames.
export const imageUrls = [
  { url: `${BASE}/wp-content/uploads/2024/03/logo-1.png`, note: "Company logo (alt: Vigahs Marine Technologies Pte Ltd); colours not described in fetched content" },
  { url: `${BASE}/wp-content/uploads/2019/11/WhatsApp-Image-2024-04-12-at-02.52.12-20-771x500.jpeg`, note: "Hero image of Load Testing service (also 370x270 card)" },
  { url: `${BASE}/wp-content/uploads/2019/11/e99b0f7c-2071-4f7a-91ef-2ec5e27830a3-1140x500.jpeg`, note: "Hero image of Supply & Rental of Certified Equipment" },
  { url: `${BASE}/wp-content/uploads/2024/03/slider_560a8a371eb17-1140x500.jpg`, note: "Hero image of Rigging Works" },
  { url: `${BASE}/wp-content/uploads/2019/11/WhatsApp-Image-2024-04-12-at-02.54.50-1140x500.jpeg`, note: "Hero image of Spooling Works" },
  { url: `${BASE}/wp-content/uploads/2024/04/WhatsApp-Image-2024-04-12-at-02.52.12-14-768x500.jpeg`, note: "Hero image of Testing Facility" },
  { url: `${BASE}/wp-content/uploads/2019/11/WhatsApp-Image-2024-04-12-at-02.47.42-1140x500.jpeg`, note: "Hero image of Third Party / MOM Certification" },
  { url: `${BASE}/wp-content/uploads/2024/04/42f520f8-6d25-459e-ad53-a75afca17e52.jpeg`, note: "Project: Our Equipment" },
  { url: `${BASE}/wp-content/uploads/2024/03/9.jpg`, note: "Project: Lifting Gears Inspection" },
  { url: `${BASE}/wp-content/uploads/2024/03/8.jpg`, note: "Project: Wire Rope Spooling" },
  { url: `${BASE}/wp-content/uploads/2024/03/7.jpg`, note: "Project: Renewal of Vessel Fenders" },
  { url: `${BASE}/wp-content/uploads/2024/03/560aa37c64f76proimg.jpg`, note: "Project: Load Test of Cargo Block" },
  { url: `${BASE}/wp-content/uploads/2024/03/WhatsApp-Image-2024-04-19-at-04.55.33-2.jpeg`, note: "Project: Load Test of Spreader Beam" },
  { url: `${BASE}/wp-content/uploads/2024/03/5.jpg`, note: "Project: Load Test of Pad Eyes" },
  { url: `${BASE}/wp-content/uploads/2024/03/4.jpg`, note: "Project: Load Test of Bollards" },
  { url: `${BASE}/wp-content/uploads/2024/03/3.jpg`, note: "Project: Load Test using Counter Weight" },
  { url: `${BASE}/wp-content/uploads/2024/03/f696f7c6-314e-48d6-871e-29f96db31b7d-1.jpeg`, note: "Project: Load Test of Lifeboat Davit / Life Boat" },
  { url: `${BASE}/wp-content/uploads/2024/03/560aa0f0b693dproimg.jpg`, note: "Project: Load Test using Test Barge / Waterbags" },
  { url: `${BASE}/wp-content/uploads/2026/05/Singapore-Load-Test-Explained-100x75.png`, note: "Blog thumbnail: Singapore Load Test Explained" },
  { url: `${BASE}/wp-content/uploads/2024/11/WhatsApp-Image-2024-04-12-at-02.47.42-1140x500-1-100x75.jpeg`, note: "Blog thumbnail: Recertification in Singapore" },
  { url: `${BASE}/wp-content/uploads/2024/11/240_F_164380174_BtKY3HixdIAb6E4ssNhFhDLlx6MBscfu-100x75.jpg`, note: "Blog thumbnail: Loadcell calibration (looks like a stock photo)" },
] as const;

// brandColors: not found (site text gives no palette; inspect logo-1.png / site CSS directly)
// testimonials: not found on site
// team / leadership: not found on site
