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
    "A commercial operator who builds practical AI systems. They drive growth, remove manual bottlenecks, and stay safe in production.",
  description:
    "Markus Robberts is a commercial operator who builds practical AI systems for growth, fewer manual bottlenecks, and work that stays safe in production.",
  url: readPublic(process.env.NEXT_PUBLIC_SITE_URL, SITE_FALLBACK),
  bookingUrl: readPublic(process.env.NEXT_PUBLIC_BOOKING_URL, BOOKING_FALLBACK),
  github: "https://github.com/robbertsmarkus",
  linkedin: "https://linkedin.com/in/markusrobberts",
  location: "Nashville, TN",
  availability: "Available for roles · Nashville, TN",
  bookingFallback: BOOKING_FALLBACK,
  siteFallback: SITE_FALLBACK,
} as const;
