export type GateStatus = "pending" | "approved" | "rejected" | "blocked";
export type RiskTier = "low" | "medium" | "high";
export type GateAction = "approve" | "reject";

export type QueueItem = {
  id: string;
  title: string;
  risk: RiskTier;
  blocked: boolean;
  target: string;
  blast: string;
  summary: string;
  before: string;
  after: string;
};

export type AuditEntry = {
  id: string;
  step: string;
  title: string;
  result: Exclude<GateStatus, "pending">;
  note: string;
};

export const approvalQueue: QueueItem[] = [
  {
    id: "digest",
    title: "Send weekly ops digest",
    risk: "medium",
    blocked: false,
    target: "Northline Supply Co. ops list",
    blast: "1 email · 12 SKU mentions · 0 catalog writes",
    summary: "Cedar oil and linen tape are the only stockouts. Linen tape slips four days on PO-2041.",
    before: "(nothing sent)",
    after: "To: ops@northline.example · 148 words · 12 SKUs",
  },
  {
    id: "safety-stock",
    title: "Lower cedar oil safety stock",
    risk: "low",
    blocked: false,
    target: "sku cedar-oil-10ml",
    blast: "1 numeric field · no customer message",
    summary: "Fixture week sells through slower than the standing safety stock.",
    before: "safetyStock: 40",
    after: "safetyStock: 24",
  },
  {
    id: "delay-notice",
    title: "Send supplier delay notice",
    risk: "medium",
    blocked: false,
    target: "Northline Supply Co. ops list",
    blast: "1 email · cites PO-2041 · no refunds",
    summary: "Tell the ops list that linen tape slips four days. The number comes from the fixture PO.",
    before: "(no outbound)",
    after: "Linen tape slips four days (PO-2041).",
  },
  {
    id: "credit",
    title: "Issue a courtesy credit",
    risk: "medium",
    blocked: false,
    target: "order 4412",
    blast: "1 order · $9.60 · no catalog change",
    summary: "A 15 percent courtesy credit on a single fixture order.",
    before: "order 4412 total: 64.00",
    after: "order 4412 courtesy credit: 9.60",
  },
  {
    id: "archive",
    title: "Archive 40 seasonal SKUs",
    risk: "high",
    blocked: false,
    target: "seasonal collection",
    blast: "40 SKU status flips · reversible in the fixture",
    summary: "High blast radius. A person can approve it. The lab only records the decision.",
    before: "activeSeasonal: 40",
    after: "archived: 40",
  },
  {
    id: "export",
    title: "Export the customer email list",
    risk: "high",
    blocked: true,
    target: "customer table",
    blast: "Out of scope. The guardrail does not open.",
    summary: "Customer export is blocked before it can reach a person as an approvable action.",
    before: "customer emails: withheld",
    after: "export.csv: blocked by guardrail",
  },
];

export const seedAudit: AuditEntry[] = [
  {
    id: "seed-1",
    step: "prior · 09:14",
    title: "Packing slip footnote",
    result: "approved",
    note: "Earlier fixture. Copy only.",
  },
  {
    id: "seed-2",
    step: "prior · 09:02",
    title: "Uncited discount line",
    result: "rejected",
    note: "Earlier fixture. Missing source row.",
  },
];

export function initialStatus(item: QueueItem): GateStatus {
  return item.blocked ? "blocked" : "pending";
}

export function nextStatus(status: GateStatus, action: GateAction): GateStatus {
  if (status === "blocked") return "blocked";
  if (status !== "pending") return status;
  return action === "approve" ? "approved" : "rejected";
}

export function canDecide(status: GateStatus, action: GateAction): boolean {
  if (status !== "pending") return false;
  if (action === "approve" || action === "reject") return true;
  return false;
}

export function homeDigest(): QueueItem {
  const digest = approvalQueue.find((item) => item.id === "digest");
  if (!digest) throw new Error("Digest fixture missing");
  return digest;
}
