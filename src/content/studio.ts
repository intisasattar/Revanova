/** Thesis statements, principles and capabilities. Edit freely. */

export const thesis = {
  statement: ["We design", "systems,", "not surfaces."],
  lede: "REVANOVA is an experimental digital studio. We treat every interface as architecture: a structure with load, procession and consequence. Surfaces age. Systems endure.",
  axioms: [
    {
      index: "01",
      title: "Structure before surface",
      body: "We draw the load paths first: information, behaviour, data. Aesthetics are the consequence of a sound structure, never a coating applied to a weak one.",
    },
    {
      index: "02",
      title: "Motion is information",
      body: "Nothing moves without cause. Every transition explains where something came from, where it went, and what changed.",
    },
    {
      index: "03",
      title: "Reduce until it resists",
      body: "We remove until removing anything more would break the work. What survives is not minimal. It is necessary.",
    },
    {
      index: "04",
      title: "Build for duration",
      body: "Trends are weather. We build for climate: systems that hold their meaning for a decade and grow without a redesign.",
    },
  ],
};

export type Capability = {
  code: string;
  stamp: string;
  name: string;
  body: string;
  deliverables: string[];
  status: "Active" | "Standby";
};

export const capabilities: Capability[] = [
  {
    code: "CAP-01",
    stamp: "T+000.12",
    name: "Spatial Interfaces",
    body: "Websites and products built as navigable architecture, with procession, threshold and arrival.",
    deliverables: ["Digital flagships", "Immersive web", "Experience design"],
    status: "Active",
  },
  {
    code: "CAP-02",
    stamp: "T+000.48",
    name: "Motion Systems",
    body: "Scroll-driven choreography and interaction grammars that make behaviour legible.",
    deliverables: ["Motion language", "Interaction prototyping", "Scroll narratives"],
    status: "Active",
  },
  {
    code: "CAP-03",
    stamp: "T+001.07",
    name: "Identity Architecture",
    body: "Rule-based and generative identities that scale without supervision.",
    deliverables: ["Generative identity", "Type systems", "Brand platforms"],
    status: "Active",
  },
  {
    code: "CAP-04",
    stamp: "T+001.62",
    name: "Design Systems",
    body: "Token-driven component libraries engineered for density, accessibility and longevity.",
    deliverables: ["Design tokens", "Component libraries", "Governance"],
    status: "Active",
  },
  {
    code: "CAP-05",
    stamp: "T+002.19",
    name: "Creative Engineering",
    body: "WebGL, WebGPU and realtime data pipelines, built to perform on every device.",
    deliverables: ["Realtime 3D", "Data visualisation", "Performance engineering"],
    status: "Active",
  },
  {
    code: "CAP-06",
    stamp: "T+002.85",
    name: "Research & Prototyping",
    body: "Speculative tools and interface experiments that test what comes next before anyone asks for it.",
    deliverables: ["Concept labs", "Technical spikes", "Future scenarios"],
    status: "Standby",
  },
];

export const protocol = [
  { step: "01", title: "Transmit", body: "Send a brief, a problem, or a half-formed idea. Two paragraphs is enough." },
  { step: "02", title: "Decode", body: "We reply within 48 hours with questions, not a sales deck." },
  { step: "03", title: "Align", body: "A working session to map the system and agree what success measures." },
  { step: "04", title: "Build", body: "Small team, short loops, weekly releases you can touch." },
];

export const constraints = [
  { code: "C-01", rule: "No decoration without function", note: "If it does not inform, it does not ship." },
  { code: "C-02", rule: "One accent, used sparingly", note: "Colour is a signal. Overuse is noise." },
  { code: "C-03", rule: "Every motion has a cause", note: "Scroll, input or state. Never ambient." },
  { code: "C-04", rule: "Performance is a feature", note: "A beautiful interface that stutters has failed." },
  { code: "C-05", rule: "Accessible by construction", note: "Keyboards, screen readers, reduced motion. Day one." },
];
