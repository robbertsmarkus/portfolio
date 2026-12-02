export type AgentId = "lead" | "catalog" | "ops" | "draft" | "gate";

export type AgentNode = {
  id: AgentId;
  name: string;
  model: string;
  scope: string;
  tools: string[];
  canWrite: boolean;
};

export const agentNodes: AgentNode[] = [
  {
    id: "lead",
    name: "Lead",
    model: "Opus class",
    scope: "Plans the digest and delegates. This seat has no write tool.",
    tools: ["plan", "delegate", "read_trace"],
    canWrite: false,
  },
  {
    id: "catalog",
    name: "Catalog",
    model: "Scoped worker",
    scope: "Reads Northline Supply Co. fixture SKUs. Updates are not on the tool list.",
    tools: ["catalog.read"],
    canWrite: false,
  },
  {
    id: "ops",
    name: "Ops",
    model: "Scoped worker",
    scope: "Reads supplier delay notes from fixture purchase orders.",
    tools: ["po.read"],
    canWrite: false,
  },
  {
    id: "draft",
    name: "Draft",
    model: "Scoped worker",
    scope: "Composes the digest from worker notes. Sending stays at the gate.",
    tools: ["draft.write_local"],
    canWrite: false,
  },
  {
    id: "gate",
    name: "Gate",
    model: "Human",
    scope: "Parks the send. Blast radius stays on screen until a person decides.",
    tools: ["approve", "reject"],
    canWrite: true,
  },
];

export type TraceEvent = {
  t: string;
  agent: AgentId;
  text: string;
};

export const agentTrace: TraceEvent[] = [
  {
    t: "00:00.0",
    agent: "lead",
    text: "Goal: weekly ops digest for Northline Supply Co. No sends.",
  },
  {
    t: "00:00.4",
    agent: "lead",
    text: "Split the work: catalog read, delay read, draft. Write tools stay off.",
  },
  {
    t: "00:01.1",
    agent: "catalog",
    text: "12 SKUs in scope. Stockouts: cedar oil, linen tape.",
  },
  {
    t: "00:01.8",
    agent: "ops",
    text: "PO-2041: linen tape slips four days. Fixture note, not a guess.",
  },
  {
    t: "00:02.6",
    agent: "draft",
    text: "Digest drafted. 148 words. Citations point at the fixture rows.",
  },
  {
    t: "00:02.7",
    agent: "gate",
    text: "Paused. Blast radius: 1 email, 12 SKU mentions, 0 catalog writes.",
  },
];

export function agentById(id: AgentId): AgentNode {
  const node = agentNodes.find((agent) => agent.id === id);
  if (!node) throw new Error(`Unknown agent: ${id}`);
  return node;
}
