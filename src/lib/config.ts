const BOOKING_FALLBACK = "https://calendar.app.google/RNH2sCRmV5oj3M1UA";
const SITE_FALLBACK = "https://themarkusrobberts.com";

function readPublic(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

export const siteConfig = {
  name: "Markus Robberts",
  role: "Agentic AI & Solutions Engineer",
  positioning:
    "Agentic AI & Solutions Engineer. Building reliable multi-agent systems, MCP tooling, and human-in-the-loop products.",
  description:
    "Markus Robberts builds reliable multi-agent systems, MCP tooling, evals, and human-in-the-loop products.",
  url: readPublic(process.env.NEXT_PUBLIC_SITE_URL, SITE_FALLBACK),
  bookingUrl: readPublic(process.env.NEXT_PUBLIC_BOOKING_URL, BOOKING_FALLBACK),
  github: "https://github.com/robbertsmarkus",
  linkedin: "https://linkedin.com/in/markusrobberts",
  location: "Nashville, TN",
  availability: "Available for contract & fractional roles · Nashville, TN",
  bookingFallback: BOOKING_FALLBACK,
  siteFallback: SITE_FALLBACK,
} as const;
