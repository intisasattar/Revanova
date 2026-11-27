/**
 * Portfolio entries ("Systems").
 *
 * These are placeholder projects. To add or replace one, edit this array:
 * drop an image into /public/images and point `image.src` at it. The card
 * deck, the systems index and every /systems/[slug] page are generated
 * from this list.
 */
export type Project = {
  slug: string;
  id: string;
  name: string;
  category: string;
  year: string;
  client: string;
  summary: string;
  description: string;
  role: string[];
  medium: string[];
  duration: string;
  image: { src: string; alt: string };
  brief: string;
  system: string;
  outcome: string;
  metrics: { value: string; label: string }[];
};

export const projects: Project[] = [
  {
    slug: "monolith",
    id: "RN-001",
    name: "Monolith",
    category: "Identity System",
    year: "2026",
    client: "Northfold Archive",
    summary: "A generative identity for a distributed cultural archive.",
    description:
      "Rule-based identity that grows a new monolith for every collection added to the archive. 4,200 marks, zero duplicates.",
    role: ["Identity architecture", "Generative design", "Web platform"],
    medium: ["WebGL", "TypeScript", "Variable type"],
    duration: "16 weeks",
    image: {
      src: "/images/system-monoliths.jpg",
      alt: "Field of concrete monoliths of varying heights casting long shadows",
    },
    brief:
      "Northfold holds forty years of material across twelve institutions. They needed an identity that could scale with every new acquisition without a designer in the loop.",
    system:
      "We encoded the archive's metadata — date, origin, medium, volume — into a set of extrusion rules. Each collection becomes a monolith whose height, mass and spacing are derived from its own records. The field is the logo.",
    outcome:
      "The identity now regenerates itself nightly. Wayfinding, publications and the online catalogue all draw from the same system, so the brand and the collection can no longer drift apart.",
    metrics: [
      { value: "4,200", label: "Unique marks generated" },
      { value: "12", label: "Institutions unified" },
      { value: "0", label: "Manual exports per month" },
    ],
  },
  {
    slug: "halo",
    id: "RN-002",
    name: "Halo",
    category: "Spatial Interface",
    year: "2026",
    client: "Lumen Biennale",
    summary: "A browser-native companion to a monumental light installation.",
    description:
      "A spatial web experience mirroring a 22-metre ring installation in real time. Visitors on-site and online share one sky.",
    role: ["Experience design", "Creative engineering", "Realtime systems"],
    medium: ["Three.js", "WebSockets", "Sensor network"],
    duration: "12 weeks",
    image: {
      src: "/images/system-ring.jpg",
      alt: "A colossal concrete ring standing in fog against a pale sky",
    },
    brief:
      "The Biennale commissioned a 22-metre ring that reacts to atmospheric data. Most of its audience would never stand beneath it.",
    system:
      "Sensors on the structure stream light, humidity and crowd density to a realtime scene. The web ring is not a recording; it is a second body of the same work, rendered on every visitor's device.",
    outcome:
      "Over the twelve-week run the online ring drew six times the physical attendance, and remote visitors could pulse the installation's light through a shared input channel.",
    metrics: [
      { value: "6×", label: "Online vs on-site audience" },
      { value: "60fps", label: "Median on mobile" },
      { value: "1.2M", label: "Shared light pulses" },
    ],
  },
  {
    slug: "strata",
    id: "RN-003",
    name: "Strata",
    category: "Design System",
    year: "2025",
    client: "Kessler Structural",
    summary: "Platform architecture and a design system for an engineering firm.",
    description:
      "A cantilevered component system built for engineers: dense, exact, unforgiving. 140 components, one structural grid.",
    role: ["Product strategy", "Design system", "Front-end architecture"],
    medium: ["React", "Design tokens", "Storybook"],
    duration: "24 weeks",
    image: {
      src: "/images/system-stack.jpg",
      alt: "Concrete slabs stacked crosswise in a cantilevered tower seen from below",
    },
    brief:
      "Kessler's tools had grown into nine disconnected applications. Engineers were re-entering the same load data four times per project.",
    system:
      "We designed a single platform shell and a design system whose spacing, type and data density are derived from one structural grid. Components stack the way slabs do: each one carries the load of the one above.",
    outcome:
      "Nine tools became one. Data is now entered once and propagates through calculation, review and documentation.",
    metrics: [
      { value: "9→1", label: "Applications consolidated" },
      { value: "140", label: "System components" },
      { value: "−63%", label: "Duplicate data entry" },
    ],
  },
  {
    slug: "signal-field",
    id: "RN-004",
    name: "Signal Field",
    category: "Data Interface",
    year: "2025",
    client: "Gridline Energy",
    summary: "A realtime landscape of a national energy grid.",
    description:
      "Grid load rendered as terrain. Operators read the state of a country's power at a glance, then drill into any node.",
    role: ["Data visualisation", "Interface design", "Creative engineering"],
    medium: ["WebGPU", "D3", "Streaming data"],
    duration: "20 weeks",
    image: {
      src: "/images/system-datafield.jpg",
      alt: "A dark landscape of square columns whose heights trace a wave",
    },
    brief:
      "Control-room operators were monitoring 3,800 substations through tables and alarms. Patterns only became visible after they became incidents.",
    system:
      "Each substation is a column; its height is live load. The field turns a spreadsheet into topography, so surges read as ridges and failures read as voids long before an alarm fires.",
    outcome:
      "Operators now spot regional imbalances visually, and the interface became the reference display in Gridline's main control room.",
    metrics: [
      { value: "3,800", label: "Live nodes rendered" },
      { value: "<200ms", label: "Data-to-pixel latency" },
      { value: "−41%", label: "Time to detect anomalies" },
    ],
  },
  {
    slug: "ascent",
    id: "RN-005",
    name: "Ascent",
    category: "Digital Flagship",
    year: "2025",
    client: "Atelier Vahl Architects",
    summary: "A digital flagship for an architecture practice.",
    description:
      "A site that is walked, not scrolled. Each project opens as a sequence of thresholds, measured in steps rather than pages.",
    role: ["Art direction", "Web design", "Development"],
    medium: ["Next.js", "Framer Motion", "Headless CMS"],
    duration: "10 weeks",
    image: {
      src: "/images/system-stair.jpg",
      alt: "A monumental stair rising between two blind concrete walls toward a lintel",
    },
    brief:
      "Atelier Vahl's work is about procession: how a body moves through space. Their old site flattened every building into a grid of thumbnails.",
    system:
      "We rebuilt navigation around thresholds. Scroll becomes ascent; each project is a stair of spaces revealed one landing at a time, with plans and sections surfacing as you climb.",
    outcome:
      "Average session time tripled and the practice credits the site with two international competition invitations in its first year.",
    metrics: [
      { value: "3.1×", label: "Session duration" },
      { value: "98", label: "Lighthouse performance" },
      { value: "2", label: "Competition invitations" },
    ],
  },
  {
    slug: "substrate",
    id: "RN-006",
    name: "Substrate",
    category: "Product Interface",
    year: "2024",
    client: "Orbis Logistics",
    summary: "An operating interface for an autonomous logistics hub.",
    description:
      "Mission control for a facility run by machines. Six storeys, 900 robots, and one calm screen for the humans who oversee them.",
    role: ["Product design", "Systems mapping", "Prototyping"],
    medium: ["React", "WebGL", "Digital twin"],
    duration: "28 weeks",
    image: {
      src: "/images/system-vault.jpg",
      alt: "Layered concrete floor plates and columns of an open parking structure",
    },
    brief:
      "Orbis' first fully autonomous hub had a digital twin, but no interface a shift supervisor could use under pressure.",
    system:
      "We sliced the twin into floor plates and reduced every robot to a vector. Supervisors move vertically through the building and only see colour when something needs a human decision.",
    outcome:
      "Supervisors handle three times more throughput per shift, and the interface is now standard across Orbis' four new hubs.",
    metrics: [
      { value: "900", label: "Autonomous units" },
      { value: "3×", label: "Throughput per supervisor" },
      { value: "4", label: "Hubs deployed" },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
