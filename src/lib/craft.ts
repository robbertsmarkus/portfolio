export const craftFilters = ["All", "Agents", "Evals", "Native", "UI Craft"] as const;

export type CraftFilter = (typeof craftFilters)[number];
export type CraftCategory = Exclude<CraftFilter, "All">;

export type CraftNote = {
  title: string;
  body: string[];
};

export type CraftStudy = {
  slug: string;
  date: string;
  title: string;
  summary: string;
  categories: CraftCategory[];
  notes: CraftNote[];
};

export const craftStudies: CraftStudy[] = [
  {
    slug: "agent-map-surface",
    date: "2026.11",
    title: "Agent Map Control Surface",
    summary:
      "A lead seat coordinates scoped workers. Writes stop at a gate, and the trace can be replayed without calling a model again.",
    categories: ["Agents", "UI Craft"],
    notes: [
      {
        title: "Topology",
        body: [
          "The lead is an Opus-class planner. It can delegate and read the trace. It cannot send mail or write the catalog.",
          "Catalog, ops, and draft are scoped workers. Each one has an allowlist of one tool. Draft can write a local buffer. It cannot address an inbox.",
          "The gate is a person. The run parks there with the blast radius in view: one email, twelve SKU mentions, zero catalog writes.",
        ],
      },
      {
        title: "Replay",
        body: [
          "The trace on this page is a stored fixture. Replay walks those lines. It does not re-enter a model, and it does not fire a tool.",
          "In the production shape, the same record lives in Postgres: plan, tool calls, and the approval decision. Notion can mirror the queue for reading. Status is written from the database, so the doc is not the source of truth.",
        ],
      },
      {
        title: "What this page refuses to do",
        body: [
          "There is no network call. Approving the gate flips local UI state and nothing else.",
          "Usage ceilings (tokens per run, tool calls per run, and a hard stop on external-write tools) are described in the case study. They are not executed here.",
        ],
      },
    ],
  },
  {
    slug: "eval-comparator",
    date: "2026.11",
    title: "LLM-as-Judge Eval & Model Comparator",
    summary:
      "Twenty-five golden cases for a Northline Supply Co. fixture: grounding, SQL accuracy, and prompt-injection resistance, with latency and a fixture token cost.",
    categories: ["Evals"],
    notes: [
      {
        title: "What is being compared",
        body: [
          "Sonnet and Haiku are scored on the same 25 cases. The judge result, latency, and token count are baked into the fixture.",
          "Pass rate is the share of cases marked pass. p50 and p95 use the nearest-rank method on that model’s latency column.",
          "Cost uses a labeled fixture rate (Sonnet 15 dollars per million tokens, Haiku 4). It is not a live price and it is not an invoice.",
        ],
      },
      {
        title: "How to read the gap",
        body: [
          "Sonnet fails one grounding edge where the fixture notes disagree. Haiku fails that case plus a warehouse hallucination, a SQL join, and a customer-export injection.",
          "Haiku is faster and cheaper on the fixture rate. The page shows both facts and does not pick a winner for you. The choice depends on the budget for the miss.",
        ],
      },
      {
        title: "Why the numbers cannot drift",
        body: [
          "Nothing on this route calls a model. Refreshing the page returns the same table.",
          "The aggregation functions are unit tested, including pass counts, p50, and p95.",
        ],
      },
    ],
  },
  {
    slug: "approval-queue",
    date: "2026.11",
    title: "Human-in-the-Loop Approval Queue",
    summary:
      "A synthetic action queue for Northline Supply Co. Risk tiers, a payload diff, and an audit log that updates as you approve or reject.",
    categories: ["Agents", "UI Craft"],
    notes: [
      {
        title: "Risk and the guardrail",
        body: [
          "Low and medium items are ordinary approvals. High still requires a person, and the diff shows the blast radius before the buttons.",
          "The customer email export is blocked. Approve stays disabled. The policy runs before the item becomes a decision.",
        ],
      },
      {
        title: "Audit log",
        body: [
          "Two prior fixture decisions are seeded so the log is not empty. Your decisions prepend a new line.",
          "A decided item stays decided until you reset the lab. That matches a queue where the interesting mistake is a double send, not a flicker.",
        ],
      },
      {
        title: "Synthetic on purpose",
        body: [
          "Northline Supply Co. is a fixture brand. Orders, SKUs, and the ops address use reserved example domains.",
          "Approving a row does not email anyone and does not write a database.",
        ],
      },
    ],
  },
  {
    slug: "timetracker-classifier",
    date: "2026.10",
    title: "TimeTracker On-Device Context Classifier",
    summary:
      "A macOS Swift path: local window context, a rule engine, and a streaming summary. This lab replays synthetic workspace fixtures only.",
    categories: ["Native"],
    notes: [
      {
        title: "Capture",
        body: [
          "The production shape reads the frontmost app with NSWorkspace and the focused window title with the accessibility API.",
          "This website cannot see your windows. The five fixtures are stand-ins: Figma, Xcode, Slack, Calendar, and Notes.",
        ],
      },
      {
        title: "Rules before the model",
        body: [
          "Bundle id and title keywords classify the obvious blocks: design, engineering, meeting.",
          "If the rule is unsure, a redacted snippet can be streamed to a model. Password-manager titles are dropped before that hop. Secrets live in Keychain, not in the repo and not in UserDefaults.",
        ],
      },
      {
        title: "What the tests cover",
        body: [
          "The case study’s XCTest target covers the rule table and the redaction filter. This page covers the same branching in the browser so you can see which hop runs.",
          "The streamed sentence is a fixture string revealed locally. No token is spent.",
        ],
      },
    ],
  },
];

export function getCraft(slug: string): CraftStudy | undefined {
  return craftStudies.find((study) => study.slug === slug);
}

export function filterCraft(filter: CraftFilter): CraftStudy[] {
  if (filter === "All") return craftStudies;
  return craftStudies.filter((study) => study.categories.includes(filter));
}
