export const homeProof = [
  {
    index: "01",
    title: "Commercial background",
    body: "DTC, eCommerce, paid media, lifecycle, and day-to-day operations. Fluent in margin, growth, and client trust.",
    wash: "wash-amber",
  },
  {
    index: "02",
    title: "Hands-on execution",
    body: "Moves from a workflow diagnosis to working software in days, instead of passing specs back and forth for quarters.",
    wash: "wash-teal",
  },
  {
    index: "03",
    title: "Built for real teams",
    body: "Focused on clear, lightweight tools people actually open and trust every day, not one-off prototypes.",
    wash: "wash-plum",
  },
] as const;

export const homeImpact = [
  {
    title: "Speed with human oversight",
    body: "Automate the research, triage, and drafting while keeping a real person on sign-off before money or customer trust moves.",
    wash: "wash-amber",
  },
  {
    title: "Protected margin and controlled cost",
    body: "Match the right level of automation to the task so routine work runs cheaply and high-stakes decisions get full care.",
    wash: "wash-teal",
  },
  {
    title: "Adoption over novelty",
    body: "Build quiet, privacy-respecting tools that fit how a team already works instead of forcing a new habit.",
    wash: "wash-slate",
  },
  {
    title: "Clear accountability",
    body: "Every automated step leaves a plain record so leaders always know what happened, what was held, and why.",
    wash: "wash-plum",
  },
] as const;

export const homeFlagships = [
  {
    title: "Human-in-the-loop commerce guardrails",
    problem: "High-value refunds, price changes, and customer notices can go out before anyone reviews them.",
    built: "A hold that waits for a person to sign off before money or a customer message moves.",
    impact: "Trust stays with the team, and the routine work still moves.",
    href: "/craft/approval-queue",
    link: "Try the live demo",
    wash: "wash-amber",
  },
  {
    title: "AI cost and quality routing",
    problem: "Shifting volume to cheaper automation can quietly drop the quality that protects the business.",
    built: "A comparison across operating scenarios before routine work moves to the faster, lower-cost path.",
    impact: "Margin improves without giving up the cases that need care.",
    href: "/craft/eval-comparator",
    link: "Try the live demo",
    wash: "wash-teal",
  },
  {
    title: "Coordinated multi-step operations",
    problem: "Lookup, drafting, and approval pile onto one person, and an outside stall stops the whole job.",
    built: "The steps split across clear owners, with a recovery path when an outside system stalls.",
    impact: "The work keeps moving, and a person still owns the send.",
    href: "/work/agent-map",
    link: "Read the writeup",
    wash: "wash-slate",
  },
  {
    title: "Private on-device time tracking",
    problem: "Teams want a true picture of the day without sending screen contents to the cloud.",
    built: "A lightweight desktop tool that classifies the workday on the machine.",
    impact: "The record stays private, and the tool is small enough to leave running.",
    href: "/work/timetracker",
    link: "Read the writeup",
    wash: "wash-plum",
  },
] as const;

export const homeSignal = {
  title: "SignalDesk",
  body: "A quieter desk for the few signals a team should act on, with the rest kept out of the way.",
} as const;
