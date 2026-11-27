/**
 * Global site configuration.
 * Replace the placeholder contact details and social handles here —
 * every page reads from this file.
 */
export const site = {
  name: "REVANOVA",
  url: "https://revanova.com",
  tagline: "Experimental digital studio",
  description:
    "REVANOVA is an experimental digital studio building interfaces, identities and motion systems with architectural precision.",
  email: "contact@revanova.com",
  location: {
    label: "Amsterdam / Remote",
    coordinates: "52.3676° N — 4.9041° E",
    timeZone: "Europe/Amsterdam",
    timeZoneLabel: "CET",
  },
  availability: "Accepting Q1 2027 engagements",
  socials: [
    { label: "Instagram", handle: "@revanova", href: "https://www.instagram.com/revanova" },
    { label: "LinkedIn", handle: "/company/revanova", href: "https://www.linkedin.com/company/revanova" },
    { label: "Behance", handle: "/revanova", href: "https://www.behance.net/revanova" },
    { label: "GitHub", handle: "/revanova", href: "https://github.com/revanova" },
  ],
} as const;

export const navigation = [
  { href: "/systems", label: "Systems", index: "01" },
  { href: "/thesis", label: "Thesis", index: "02" },
  { href: "/interface", label: "Interface", index: "03" },
] as const;
