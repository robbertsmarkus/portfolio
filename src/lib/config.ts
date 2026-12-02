const BOOKING_FALLBACK = "https://calendar.app.google/RNH2sCRmV5oj3M1UA";
const SITE_FALLBACK = "https://themarkusrobberts.xyz";

function readPublic(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

export function themeFromCookie(value: string | undefined): "light" | "dark" {
  return value === "dark" ? "dark" : "light";
}

export const siteConfig = {
  name: "Markus Robberts",
  role: "AI & Solutions Engineer",
  positioning:
    "Operator and AI & Solutions Engineer. I connect a commercial decision to a system that can run it: protected revenue, controlled cost, and a pace a team will keep.",
  description:
    "Markus Robberts is an operator and AI & Solutions Engineer. He builds systems that protect revenue, control cost, and hold up in production.",
  url: readPublic(process.env.NEXT_PUBLIC_SITE_URL, SITE_FALLBACK),
  bookingUrl: readPublic(process.env.NEXT_PUBLIC_BOOKING_URL, BOOKING_FALLBACK),
  github: "https://github.com/robbertsmarkus",
  linkedin: "https://linkedin.com/in/markusrobberts",
  location: "Nashville, TN",
  availability: "Available for contract & fractional roles · Nashville, TN",
  bookingFallback: BOOKING_FALLBACK,
  siteFallback: SITE_FALLBACK,
} as const;
