export type WorkAside = {
  label: string;
  value: string;
};

export type WorkSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  aside?: WorkAside[];
};

export type WorkStudy = {
  slug: string;
  title: string;
  eyebrow: string;
  year: string;
  summary: string;
  stack: string[];
  metric: { label: string; value: string };
  relatedCraft?: { href: string; label: string };
  sections: WorkSection[];
};

export const workStudies: WorkStudy[] = [
  {
    slug: "agent-map",
    title: "Multi-agent control surface",
    eyebrow: "MCP automation",
    year: "2026",
    summary:
      "A supervisor, scoped workers, and a person at the write path. Neon holds the run. Notion mirrors the queue. launchd only wakes the loop.",
    stack: ["Neon Postgres", "Notion mirror", "launchd", "MCP", "Approval gates"],
    metric: { label: "External writes", value: "Parked at a gate" },
    relatedCraft: {
      href: "/craft/agent-map-surface",
      label: "Open the agent map lab",
    },
    sections: [
      {
        heading: "The failure worth designing against",
        paragraphs: [
          "A stack that can read a doc and write a row is useful on the happy path and expensive on a fan-out. The design question was not how to add another agent. It was how a bad plan fails closed.",
          "The control surface is the product. The model is a seat in it, with a tool list, a budget, and a place to stop.",
        ],
        aside: [
          { label: "Lead", value: "Plans and delegates. No write tools." },
          { label: "Workers", value: "One allowlisted tool each." },
          { label: "Gate", value: "Human decision before any external write." },
        ],
      },
      {
        heading: "Orchestration",
        paragraphs: [
          "launchd starts the supervisor on a cadence. A run that hits a gate parks itself. The next tick resumes from the stored state and does not send twice.",
          "The lead is an Opus-class planner. Catalog, ops, and draft workers receive a scoped goal and a tool allowlist. Draft can fill a local buffer. Addressing an inbox is a different tool, and that tool is not on the worker.",
        ],
        bullets: [
          "Token ceiling per run.",
          "Tool-call ceiling per run.",
          "Hard stop on any tool tagged external-write until the gate records an approval.",
        ],
        aside: [
          { label: "Scheduler", value: "launchd wakes the loop. It does not decide." },
          { label: "Idempotency", value: "Parked runs resume. They do not fork a second send." },
        ],
      },
      {
        heading: "Postgres as the record, Notion as the mirror",
        paragraphs: [
          "Neon Postgres stores the run, the tool calls, and the approval. That is the source of truth.",
          "Notion holds a two-way mirror for people who live in the doc: they can read the queue and record a decision. Status fields are written from the database. A hand edit in the doc does not outrank the row.",
        ],
        aside: [
          { label: "Source of truth", value: "Postgres run record" },
          { label: "Mirror", value: "Notion queue for reading and the human decision" },
          { label: "Replay", value: "Reads the stored trace. Does not call the model again." },
        ],
      },
      {
        heading: "What I would harden next",
        paragraphs: [
          "The fixture eval set is the promotion gate for prompt and tool changes. A diff that drops the judge pass rate, or blows the p95 budget, does not ship.",
          "The next piece is a single screen that shows budget burned, gate wait time, and the last rejected blast radius, so the operator does not have to reconstruct it from rows.",
        ],
      },
    ],
  },
  {
    slug: "timetracker",
    title: "On-device context classifier",
    eyebrow: "macOS Swift",
    year: "2026",
    summary:
      "A menu-bar path that classifies focus from the frontmost app and window title. Capture stays on the machine. The model is a last hop, not the default.",
    stack: ["Swift", "SwiftUI", "NSWorkspace", "SQLite", "Keychain", "XCTest"],
    metric: { label: "Window titles", value: "Stay on device" },
    relatedCraft: {
      href: "/craft/timetracker-classifier",
      label: "Replay the classifier fixtures",
    },
    sections: [
      {
        heading: "What the app is allowed to know",
        paragraphs: [
          "Focus tracking is only useful if it can name the work, and only acceptable if the raw window title is not the thing you ship to an API by default.",
          "The capture path uses NSWorkspace for the frontmost application and the accessibility API for the focused window title. Both reads stay in process.",
        ],
        aside: [
          { label: "Capture", value: "NSWorkspace + AX window title" },
          { label: "Store", value: "Local SQLite session log" },
          { label: "Secrets", value: "Keychain only" },
        ],
      },
      {
        heading: "Rules first",
        paragraphs: [
          "A small rule table handles the obvious bundles: design tools, editors, calendars, communication apps. A meeting bundle during a busy block is a meeting. It does not need a model.",
          "When the title is ambiguous, the app can stream a redacted snippet to a provider-agnostic summary layer. The provider can change. The redaction filter does not.",
        ],
        bullets: [
          "Password-manager titles are dropped before any network hop.",
          "Message bodies are not part of the payload. Channel labels can be.",
          "The summary is a single line stored next to the local session, not a transcript.",
        ],
      },
      {
        heading: "Tests and the public lab",
        paragraphs: [
          "XCTest covers the rule table and the redaction filter. Those are the branches that fail quietly if they rot.",
          "The public lab replays six synthetic fixtures, including a keychain prompt that is dropped on device, so the same branching is visible without reading anyone's real windows. The sentence on that page is local. It does not call a model.",
        ],
        aside: [
          { label: "XCTest", value: "Rule table and redaction filter" },
          { label: "Public site", value: "Synthetic fixtures only" },
          { label: "Providers", value: "Streaming layer is swappable" },
        ],
      },
    ],
  },
  {
    slug: "personal-platform",
    title: "Personal platform",
    eyebrow: "App Router",
    year: "2026",
    summary:
      "The signed-in product stack behind this public shell: strict TypeScript, Neon Postgres, Drizzle, passkeys with TOTP, and theme tokens that do not fork the components.",
    stack: ["Next.js", "TypeScript", "Neon Postgres", "Drizzle", "Passkeys", "Vitest"],
    metric: { label: "Theme", value: "Tokens, both modes" },
    sections: [
      {
        heading: "A public shell and a signed-in core",
        paragraphs: [
          "Day 1 of this site is the public shell: the lab, the case studies, and the theme. It does not connect to a database and it does not call a model.",
          "The platform pattern next to it is for product work that needs a user: accounts, rows, and a session. The two share typecheck, theme tokens, and the habit of testing the domain logic without a browser.",
        ],
        aside: [
          { label: "This site", value: "Static fixtures, no live API" },
          { label: "Signed-in core", value: "Neon + Drizzle, migrations in git" },
          { label: "Auth", value: "Passkey plus TOTP" },
        ],
      },
      {
        heading: "Auth and sessions",
        paragraphs: [
          "Passkeys are the primary sign-in. TOTP is the second factor for recovery and for seats that should not depend on a single device.",
          "Session cookies are httpOnly, Secure, and SameSite. The database stores a hash of the session id, not the raw cookie.",
        ],
        bullets: [
          "Trusted origins are an explicit list.",
          "A passkey ceremony that fails does not fall through to a weaker default.",
          "Auth branches are covered beside the schema, not only by clicking the form.",
        ],
      },
      {
        heading: "Theme tokens",
        paragraphs: [
          "Light and dark are two values of the same CSS variables. Components do not carry a parallel class set.",
          "The toggle on this site writes a theme cookie and updates the document element. The server renders the matching attribute on the next request, so the first paint agrees with the last choice.",
        ],
        aside: [
          { label: "Tokens", value: "Canvas, ink, line, cobalt, emerald, amber, coral" },
          { label: "Persistence", value: "theme cookie" },
          { label: "Tests", value: "Vitest on domain logic" },
        ],
      },
    ],
  },
];

export const signalDesk = {
  title: "SignalDesk",
  summary:
    "In progress. A desk for signals that should reach a person, and a quiet bin for the ones that should not. The writeup waits on a boring eval set.",
};

export function getWork(slug: string): WorkStudy | undefined {
  return workStudies.find((study) => study.slug === slug);
}
