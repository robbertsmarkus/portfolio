export const craftFilters = ["All", "Agents", "Evals", "Native", "UI Craft"] as const;

export type CraftFilter = (typeof craftFilters)[number];
export type CraftCategory = Exclude<CraftFilter, "All">;

export type CraftNote = {
  title: string;
  body: string[];
  code?: string;
};

export type CraftStudy = {
  slug: string;
  date: string;
  title: string;
  summary: string;
  outcome: string;
  categories: CraftCategory[];
  notes: CraftNote[];
};

export const craftFilterLabel: Record<CraftFilter, string> = {
  All: "All",
  Agents: "Oversight",
  Evals: "Cost",
  Native: "On device",
  "UI Craft": "Interface",
};

export const craftStudies: CraftStudy[] = [
  {
    slug: "agent-map-surface",
    date: "2026.11",
    title: "Clear ownership when the work is split",
    summary:
      "See a weekly operations note move from lookup, to draft, to a person. Then stall a downstream service, or trip a safety rule, and watch the recovery.",
    outcome: "Accountability",
    categories: ["Agents", "UI Craft"],
    notes: [
      {
        title: "Architecture",
        body: [
          "The coordinator plans and delegates. Catalog, ops, and draft each hold one tool. MCP connectors are the only path to Postgres, Notion, and GitHub.",
          "GitHub in this lab writes a local buffer. It cannot open a pull request. Notion mirrors a purchase-order note. The row in the fixture is the source of truth.",
          "Every happy path ends at the approval checkpoint. The send stays parked with the blast radius in view.",
        ],
      },
      {
        title: "Tradeoffs",
        body: [
          "A single coordinator is easier to trace than a mesh. The cost is a bottleneck: every handoff is visible, and none of them run in parallel on this page.",
          "Connectors are allowlisted. Adding a tool means adding a node, a payload, and a test, which is slower than giving the coordinator a general client.",
        ],
      },
      {
        title: "Failure modes",
        body: [
          "MCP timeout: Postgres misses twice. Catalog retries once, then reads a cached fixture snapshot and marks the handoff degraded. The gate still pauses the send.",
          "Guardrail block: draft attaches a customer export. The checkpoint blocks it, the coordinator narrows the scope, and draft retries without the file.",
          "The trace is a stored fixture. Replay does not call a model and does not fire a tool.",
        ],
        code: `on timeout(postgres):
  retry once
  if timeout again:
    read the cached snapshot
    mark the handoff degraded
  stop at the gate`,
      },
    ],
  },
  {
    slug: "eval-comparator",
    date: "2026.11",
    title: "Prove the quality, then cut the cost",
    summary:
      "Twelve Northline Supply Co. scenarios. Compare a careful model, a faster one, and a route that sends routine work to the cheaper option without dropping accuracy.",
    outcome: "Cost and quality",
    categories: ["Evals"],
    notes: [
      {
        title: "Architecture",
        body: [
          "Each case stores a Sonnet result and a Haiku result: pass or fail, latency, tokens, and the actual string. Nothing on this route calls a model.",
          "The hybrid router is a pure policy. Latency-sensitive cases go to Haiku. Guardrail cases go to Sonnet. Tool and JSON cases use Haiku when it already passes, and Sonnet otherwise.",
          "Hybrid latency adds 18ms of router overhead. Cost uses the chosen seat's fixture rate: $15 per million tokens for Sonnet, $4 for Haiku.",
        ],
      },
      {
        title: "Tradeoffs",
        body: [
          "Sonnet wins the careful cases and misses the latency budgets. Haiku is cheap and fast, and it fails a write-shaped tool call, two JSON edges, and a secret echo.",
          "The router recovers most of both gaps. It still fails the case where Haiku is fast but drops the SKU, because that case is routed on latency rather than on a second judge.",
          "Pass rate, p95, and cost per 1,000 runs are the scorecard. The page does not pick a winner. The miss you can afford is the actual decision.",
        ],
      },
      {
        title: "Failure modes",
        body: [
          "A failure diff is the expected string against the actual string. Latency failures can show a correct actual value and still fail the assertion.",
          "Playback walks a cursor over the fixture. The scorecard is the prefix. Refreshing the page returns the same table.",
        ],
        code: `route(case):
  if case.kind == routing: return haiku
  if case.kind == guardrail: return sonnet
  if haiku.passes(case): return haiku
  return sonnet`,
      },
    ],
  },
  {
    slug: "approval-queue",
    date: "2026.11",
    title: "A person signs off before money or trust moves",
    summary:
      "Set a dollar limit, hold high-impact actions for a signature, and block anything that still contains private customer data. Then keep the receipt.",
    outcome: "Risk",
    categories: ["Agents", "UI Craft"],
    notes: [
      {
        title: "Architecture",
        body: [
          "The policy is a pure function of the scenario, the controls, and the payload. The browser re-evaluates on every change. There is no network call.",
          "Strict redaction wins first. A remaining email or signing secret blocks the call. A bulk webhook over the ceiling blocks even after the secret is cleared. Other over-ceiling calls pause. Human sign-off pauses a call that would otherwise pass.",
          "Approve, reject, and edit append to a trace. The receipt freezes the verdict, the controls, and the logged payload.",
        ],
      },
      {
        title: "Tradeoffs",
        body: [
          "Blocking is safer than pausing, and it is also how a useful call dies. Redaction blocks instead of silently stripping, so the operator sees the field that failed.",
          "The dollar ceiling is a single number for three different blasts: refund amount, price delta times on-hand units, and destinations times a fixture weight of $6. One slider is easier to read than three policies, and it is a coarser tool.",
        ],
      },
      {
        title: "Failure modes",
        body: [
          "Approve is refused while the verdict is block. A second approve or reject is a no-op, so the receipt cannot double-send.",
          "Editing the payload clears the open decision and appends a new evaluate step. If you move a control after a receipt, the receipt stays as history and the live verdict is labeled stale.",
          "Northline Supply Co. is a fixture brand. Approving a row does not email anyone and does not write a database.",
        ],
        code: `evaluate(call, policy):
  if policy.strict and hasSensitive(call): return block
  if call.blockWhenOver and blast(call) > policy.threshold: return block
  if blast(call) > policy.threshold or policy.requireHuman: return pause
  return pass`,
      },
    ],
  },
  {
    slug: "timetracker-classifier",
    date: "2026.10",
    title: "Know where the day went, without exporting the screen",
    summary:
      "Scrub a sample workday. Routine work is filed on the device. Sensitive windows are dropped. Only an ambiguous moment would ever be escalated.",
    outcome: "Adoption",
    categories: ["Native"],
    notes: [
      {
        title: "Architecture",
        body: [
          "The production shape reads the frontmost app with NSWorkspace and the focused window title with the accessibility API. Both reads stay on device.",
          "This website cannot see your windows. Six fixtures stand in: Figma, Xcode, Slack, Calendar, Notes, and a Keychain prompt.",
          "The threshold is the contract. At or above it, the rule wins and the model is not called. Below it, the next hop is a redacted snippet. A secret bundle is dropped before that comparison.",
        ],
      },
      {
        title: "Tradeoffs",
        body: [
          "A higher threshold files fewer blocks locally and spends more fallback tokens. A lower threshold is cheaper and will misfile an ambiguous title.",
          "The timeline is a scrubber, not a recording of this machine. Mean confidence, hop counts, and token estimates are derived from the marks at or before the playhead.",
        ],
      },
      {
        title: "Failure modes",
        body: [
          "Keychain titles are dropped even when the rule score is high. The failure mode to avoid is a confident secret leaving the machine.",
          "Slack and Notes sit under a 0.75 threshold on purpose. Raise or lower the slider to watch the hop flip. The sentence on the page is a local fixture. No token is spent.",
        ],
        code: `classify(window, threshold):
  if secret(window): return drop
  if ruleScore(window) >= threshold: return local
  return fallback(redact(window))`,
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

export function adjacentCraft(slug: string): { previous?: CraftStudy; next?: CraftStudy } {
  const index = craftStudies.findIndex((study) => study.slug === slug);
  if (index < 0) return {};
  return {
    previous: index > 0 ? craftStudies[index - 1] : undefined,
    next: index < craftStudies.length - 1 ? craftStudies[index + 1] : undefined,
  };
}
