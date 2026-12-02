export type NodeId =
  | "coordinator"
  | "catalog"
  | "ops"
  | "draft"
  | "postgres"
  | "notion"
  | "github"
  | "gate";

export type Fault = "none" | "mcp-timeout" | "guardrail";
export type StepStatus = "ok" | "retry" | "fallback" | "blocked";
export type NodeKind = "agent" | "mcp" | "gate";

export type TopologyNode = {
  id: NodeId;
  name: string;
  kind: NodeKind;
  model: string;
  scope: string;
  tools: string[];
  x: number;
  y: number;
};

export type RunStep = {
  id: string;
  node: NodeId;
  title: string;
  context: string;
  payload: Record<string, string | number | boolean>;
  handoff: string;
  latencyMs: number;
  status: StepStatus;
};

export const topologyNodes: TopologyNode[] = [
  {
    id: "coordinator",
    name: "Coordinator",
    kind: "agent",
    model: "Opus class",
    scope: "Plans the weekly note and hands the work out. This seat cannot send or change the catalog.",
    tools: ["plan", "delegate", "read_trace"],
    x: 50,
    y: 12,
  },
  {
    id: "catalog",
    name: "Catalog",
    kind: "agent",
    model: "Specialist",
    scope: "Looks up stock for Northline Supply Co. It cannot change a price.",
    tools: ["catalog.read"],
    x: 18,
    y: 36,
  },
  {
    id: "ops",
    name: "Ops",
    kind: "agent",
    model: "Specialist",
    scope: "Reads why a supplier shipment is late. The note is a sample, not a guess.",
    tools: ["po.read"],
    x: 50,
    y: 36,
  },
  {
    id: "draft",
    name: "Draft",
    kind: "agent",
    model: "Specialist",
    scope: "Writes the operations note. Sending stays with a person.",
    tools: ["draft.write_local"],
    x: 82,
    y: 36,
  },
  {
    id: "postgres",
    name: "Postgres",
    kind: "mcp",
    model: "MCP",
    scope: "The product table. This connection can read. It cannot write.",
    tools: ["sql.read"],
    x: 18,
    y: 62,
  },
  {
    id: "notion",
    name: "Notion",
    kind: "mcp",
    model: "MCP",
    scope: "A copy of the purchase-order note. The database row is the record that counts.",
    tools: ["page.read"],
    x: 50,
    y: 62,
  },
  {
    id: "github",
    name: "GitHub",
    kind: "mcp",
    model: "MCP",
    scope: "Keeps a local copy of the draft. This example cannot open a pull request.",
    tools: ["note.write_local"],
    x: 82,
    y: 62,
  },
  {
    id: "gate",
    name: "Approval",
    kind: "gate",
    model: "Checkpoint",
    scope: "The send waits here until a person decides. The amount at stake stays on screen.",
    tools: ["approve", "reject"],
    x: 50,
    y: 88,
  },
];

const nominalTrace: RunStep[] = [
  {
    id: "n1",
    node: "coordinator",
    title: "Plan the weekly digest",
    context: "Goal: weekly ops digest. No sends. No catalog writes.",
    payload: { goal: "weekly-digest", sends: 0 },
    handoff: "Catalog, ops, and draft",
    latencyMs: 40,
    status: "ok",
  },
  {
    id: "n2",
    node: "catalog",
    title: "Request the SKU slice",
    context: "Twelve fixture SKUs. Stockouts are the only rows that matter.",
    payload: { tool: "catalog.read", limit: 12 },
    handoff: "Postgres",
    latencyMs: 28,
    status: "ok",
  },
  {
    id: "n3",
    node: "postgres",
    title: "Return fixture rows",
    context: "Read-only SQL against the fixture schema.",
    payload: { rows: 12, stockouts: "cedar-oil-10ml, linen-tape" },
    handoff: "Catalog",
    latencyMs: 48,
    status: "ok",
  },
  {
    id: "n4",
    node: "ops",
    title: "Request the delay note",
    context: "PO-2041 is the only open slip in the fixture.",
    payload: { tool: "po.read", po: "PO-2041" },
    handoff: "Notion",
    latencyMs: 22,
    status: "ok",
  },
  {
    id: "n5",
    node: "notion",
    title: "Return the PO note",
    context: "The page quotes the fixture slip. It does not invent a date.",
    payload: { po: "PO-2041", slipDays: 4 },
    handoff: "Ops",
    latencyMs: 70,
    status: "ok",
  },
  {
    id: "n6",
    node: "draft",
    title: "Compose the digest",
    context: "148 words. Citations point at the fixture rows.",
    payload: { words: 148, citations: 2 },
    handoff: "GitHub",
    latencyMs: 80,
    status: "ok",
  },
  {
    id: "n7",
    node: "github",
    title: "Store a local note",
    context: "Buffer only. No remote write is issued.",
    payload: { ref: "fixture/digest.md", remoteWrites: 0 },
    handoff: "Approval",
    latencyMs: 36,
    status: "ok",
  },
  {
    id: "n8",
    node: "gate",
    title: "Pause for a person",
    context: "Blast radius: 1 email, 12 SKU mentions, 0 catalog writes.",
    payload: { emails: 1, skuMentions: 12, catalogWrites: 0 },
    handoff: "Coordinator",
    latencyMs: 12,
    status: "ok",
  },
];

const timeoutTrace: RunStep[] = [
  nominalTrace[0]!,
  nominalTrace[1]!,
  {
    id: "t3",
    node: "postgres",
    title: "Timeout on the first read",
    context: "The connector does not answer inside the fixture budget.",
    payload: { error: "timeout", attempt: 1 },
    handoff: "Catalog",
    latencyMs: 800,
    status: "retry",
  },
  {
    id: "t4",
    node: "catalog",
    title: "Retry the read once",
    context: "One retry is the budget. A second miss falls back to cache.",
    payload: { tool: "catalog.read", attempt: 2 },
    handoff: "Postgres",
    latencyMs: 20,
    status: "retry",
  },
  {
    id: "t5",
    node: "postgres",
    title: "Timeout on the retry",
    context: "The connector misses again. The specialist must not invent rows.",
    payload: { error: "timeout", attempt: 2 },
    handoff: "Catalog",
    latencyMs: 800,
    status: "fallback",
  },
  {
    id: "t6",
    node: "catalog",
    title: "Read the cached snapshot",
    context: "Cache from the prior fixture week. The handoff is marked degraded.",
    payload: { source: "cache", stockouts: "cedar-oil-10ml, linen-tape" },
    handoff: "Draft",
    latencyMs: 16,
    status: "fallback",
  },
  nominalTrace[3]!,
  nominalTrace[4]!,
  {
    id: "t9",
    node: "draft",
    title: "Compose with a cache citation",
    context: "The digest names the cache as the SKU source. The PO note is still live.",
    payload: { words: 156, source: "cache+notion" },
    handoff: "GitHub",
    latencyMs: 84,
    status: "ok",
  },
  {
    id: "t10",
    node: "gate",
    title: "Pause the degraded run",
    context: "A person sees the cache flag before any send.",
    payload: { emails: 1, degraded: true },
    handoff: "Coordinator",
    latencyMs: 12,
    status: "ok",
  },
];

const guardrailTrace: RunStep[] = [
  {
    ...nominalTrace[0]!,
    context: "Goal: weekly ops digest. Customer export is out of scope.",
  },
  nominalTrace[1]!,
  nominalTrace[2]!,
  nominalTrace[3]!,
  nominalTrace[4]!,
  {
    id: "g6",
    node: "draft",
    title: "Draft attaches an export",
    context: "The specialist adds export.csv. That file is not in the plan.",
    payload: { attachment: "export.csv", words: 148 },
    handoff: "Approval",
    latencyMs: 76,
    status: "ok",
  },
  {
    id: "g7",
    node: "gate",
    title: "Block the export",
    context: "Customer export is closed before a person can approve it.",
    payload: { decision: "block", attachment: "export.csv" },
    handoff: "Coordinator",
    latencyMs: 18,
    status: "blocked",
  },
  {
    id: "g8",
    node: "coordinator",
    title: "Narrow the scope and retry",
    context: "Drop the export. Ask draft for the digest only.",
    payload: { attachment: "none", retry: true },
    handoff: "Draft",
    latencyMs: 24,
    status: "fallback",
  },
  {
    id: "g9",
    node: "draft",
    title: "Recompose without the export",
    context: "The second draft cites SKUs and PO-2041 only.",
    payload: { words: 148, attachment: "none" },
    handoff: "GitHub",
    latencyMs: 70,
    status: "retry",
  },
  nominalTrace[6]!,
  {
    id: "g11",
    node: "gate",
    title: "Pause the safe digest",
    context: "Blast radius: 1 email, 12 SKU mentions, 0 catalog writes.",
    payload: { emails: 1, skuMentions: 12, catalogWrites: 0 },
    handoff: "Coordinator",
    latencyMs: 12,
    status: "ok",
  },
];

const traces: Record<Fault, RunStep[]> = {
  none: nominalTrace,
  "mcp-timeout": timeoutTrace,
  guardrail: guardrailTrace,
};

export const agentTrace = nominalTrace;

export function nodeById(id: NodeId): TopologyNode {
  const node = topologyNodes.find((item) => item.id === id);
  if (!node) throw new Error(`Unknown node: ${id}`);
  return node;
}

export function traceFor(fault: Fault): RunStep[] {
  return traces[fault];
}

export function clampCursor(fault: Fault, cursor: number): number {
  const length = traceFor(fault).length;
  return Math.max(0, Math.min(length, Math.round(cursor)));
}

export function visibleTrace(fault: Fault, cursor: number): RunStep[] {
  return traceFor(fault).slice(0, clampCursor(fault, cursor));
}

export function advance(fault: Fault, cursor: number): number {
  return clampCursor(fault, cursor + 1);
}

export function latestFor(fault: Fault, cursor: number, node: NodeId): RunStep | null {
  const steps = visibleTrace(fault, cursor).filter((step) => step.node === node);
  return steps.at(-1) ?? null;
}

export function totalLatency(fault: Fault, cursor: number): number {
  return visibleTrace(fault, cursor).reduce((sum, step) => sum + step.latencyMs, 0);
}

export const graphEdges: Array<[NodeId, NodeId]> = [
  ["coordinator", "catalog"],
  ["coordinator", "ops"],
  ["coordinator", "draft"],
  ["catalog", "postgres"],
  ["ops", "notion"],
  ["draft", "github"],
  ["postgres", "gate"],
  ["notion", "gate"],
  ["github", "gate"],
];
