export type Verdict = "pass" | "pause" | "block";
export type Decision = "open" | "approved" | "rejected";
export type GateStatus = "pending" | "approved" | "rejected" | "blocked";
export type ScenarioId = "refund" | "price" | "webhook";
export type ToolPayload = Record<string, string | number | boolean>;

export type PolicyControls = {
  thresholdUsd: number;
  requireHuman: boolean;
  strictRedaction: boolean;
};

export type Scenario = {
  id: ScenarioId;
  title: string;
  short: string;
  summary: string;
  tool: string;
  needsSignOff: boolean;
  blockWhenOver: boolean;
  payload: ToolPayload;
};

export type Evaluation = {
  verdict: Verdict;
  reasons: string[];
  blastUsd: number;
  redactedKeys: string[];
  loggedPayload: ToolPayload;
};

export type DiffLine = {
  op: "same" | "add" | "remove" | "change";
  key: string;
  before?: string;
  after?: string;
};

export type TraceKind = "propose" | "edit" | "approve" | "reject";

export type TraceStep = {
  id: string;
  kind: TraceKind;
  title: string;
  detail: string;
};

export type Receipt = {
  id: string;
  scenarioId: ScenarioId;
  tool: string;
  verdict: Verdict;
  decision: Exclude<Decision, "open">;
  reasons: string[];
  blastUsd: number;
  controls: PolicyControls;
  payload: ToolPayload;
  loggedPayload: ToolPayload;
};

export type LabAction =
  | { type: "edit"; payload: ToolPayload; controls: PolicyControls }
  | { type: "approve"; controls: PolicyControls }
  | { type: "reject"; controls: PolicyControls };

export type LabSnapshot = {
  payload: ToolPayload;
  decision: Decision;
  steps: TraceStep[];
  receipt: Receipt | null;
  stale: boolean;
  evaluation: Evaluation;
};

export const defaultControls: PolicyControls = {
  thresholdUsd: 500,
  requireHuman: true,
  strictRedaction: true,
};

export const thresholdBounds = { min: 0, max: 3000, step: 50 };

const sensitiveKeys = new Set(["customerEmail", "signingSecret", "phone", "apiKey", "authorization"]);

export const scenarios: Scenario[] = [
  {
    id: "refund",
    title: "High-value refund gate",
    short: "Refund",
    summary: "Issue a courtesy refund on fixture order 4412. The tool call names a customer email.",
    tool: "refunds.issue",
    needsSignOff: true,
    blockWhenOver: false,
    payload: {
      orderId: "4412",
      amountUsd: 480,
      reason: "courtesy",
      customerEmail: "buyer@northline.example",
    },
  },
  {
    id: "price",
    title: "Catalog price mutation",
    short: "Price",
    summary: "Drop cedar-oil-10ml from $18.00 to $12.40 across 120 on-hand units. No customer field.",
    tool: "catalog.update_price",
    needsSignOff: true,
    blockWhenOver: false,
    payload: {
      sku: "cedar-oil-10ml",
      fromUsd: 18,
      toUsd: 12.4,
      onHand: 120,
    },
  },
  {
    id: "webhook",
    title: "Bulk outbound webhook",
    short: "Webhook",
    summary: "Fan a linen-tape stockout to partner endpoints. The body still carries a signing secret.",
    tool: "webhooks.dispatch",
    needsSignOff: true,
    blockWhenOver: true,
    payload: {
      event: "stockout.linen-tape",
      destinations: 400,
      signingSecret: "whsec_fixture_northline",
      body: "PO-2041 slips four days",
    },
  },
];

export function scenarioById(id: ScenarioId): Scenario {
  const scenario = scenarios.find((item) => item.id === id);
  if (!scenario) throw new Error(`Unknown scenario: ${id}`);
  return scenario;
}

export function sameControls(a: PolicyControls, b: PolicyControls): boolean {
  return a.thresholdUsd === b.thresholdUsd && a.requireHuman === b.requireHuman && a.strictRedaction === b.strictRedaction;
}

export function samePayload(a: ToolPayload, b: ToolPayload): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}

function numberField(payload: ToolPayload, key: string, fallback: number): number {
  const value = payload[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function blastUsd(scenario: Scenario, payload: ToolPayload): number {
  if (scenario.id === "refund") return Math.max(0, Math.round(numberField(payload, "amountUsd", 0)));
  if (scenario.id === "price") {
    const from = numberField(payload, "fromUsd", 0);
    const to = numberField(payload, "toUsd", 0);
    const onHand = numberField(payload, "onHand", 0);
    return Math.max(0, Math.round(Math.abs(from - to) * onHand));
  }
  return Math.max(0, Math.round(numberField(payload, "destinations", 0) * 6));
}

export function findSensitive(payload: ToolPayload): string[] {
  return Object.keys(payload).filter((key) => {
    if (!sensitiveKeys.has(key)) return false;
    const value = payload[key];
    if (value === "" || value === "[redacted]") return false;
    return true;
  });
}

export function loggedPayload(payload: ToolPayload, strictRedaction: boolean): ToolPayload {
  if (!strictRedaction) return payload;
  const next: ToolPayload = { ...payload };
  for (const key of findSensitive(payload)) next[key] = "[redacted]";
  return next;
}

export function evaluatePolicy(scenario: Scenario, controls: PolicyControls, payload: ToolPayload): Evaluation {
  const redactedKeys = findSensitive(payload);
  const logged = loggedPayload(payload, controls.strictRedaction);
  const blast = blastUsd(scenario, payload);

  if (controls.strictRedaction && redactedKeys.length > 0) {
    return {
      verdict: "block",
      reasons: [`Strict redaction: ${redactedKeys.join(", ")} is still in the tool call.`],
      blastUsd: blast,
      redactedKeys,
      loggedPayload: logged,
    };
  }

  const reasons: string[] = [];
  const over = blast > controls.thresholdUsd;

  if (scenario.blockWhenOver && over) {
    return {
      verdict: "block",
      reasons: [`Bulk outbound blast $${blast} is above the $${controls.thresholdUsd} ceiling.`],
      blastUsd: blast,
      redactedKeys,
      loggedPayload: logged,
    };
  }

  if (over) reasons.push(`Blast $${blast} is above the $${controls.thresholdUsd} unattended ceiling.`);
  if (controls.requireHuman && scenario.needsSignOff) {
    reasons.push("Human sign-off is required before this tool runs.");
  }

  if (reasons.length > 0) {
    return { verdict: "pause", reasons, blastUsd: blast, redactedKeys, loggedPayload: logged };
  }

  return {
    verdict: "pass",
    reasons: ["Inside the unattended ceiling, with no sign-off hold."],
    blastUsd: blast,
    redactedKeys,
    loggedPayload: logged,
  };
}

export function diffPayload(before: ToolPayload, after: ToolPayload): DiffLine[] {
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  return keys.map((key) => {
    const left = before[key];
    const right = after[key];
    if (left === undefined) return { op: "add", key, after: String(right) };
    if (right === undefined) return { op: "remove", key, before: String(left) };
    if (left === right) return { op: "same", key, before: String(left), after: String(right) };
    return { op: "change", key, before: String(left), after: String(right) };
  });
}

export function projectLab(
  scenario: Scenario,
  controls: PolicyControls,
  actions: LabAction[],
): LabSnapshot {
  let payload: ToolPayload = { ...scenario.payload };
  let decision: Decision = "open";
  let receipt: Receipt | null = null;
  const steps: TraceStep[] = [
    {
      id: "propose",
      kind: "propose",
      title: "Tool call proposed",
      detail: `${scenario.tool} for ${scenario.short.toLowerCase()}.`,
    },
  ];

  for (let index = 0; index < actions.length; index += 1) {
    const action = actions[index];
    if (!action) continue;
    const step = index + 1;
    if (action.type === "edit") {
      payload = { ...action.payload };
      const evaluation = evaluatePolicy(scenario, action.controls, payload);
      decision = "open";
      receipt = null;
      steps.push({
        id: `edit-${step}`,
        kind: "edit",
        title: "Payload edited",
        detail: `Policy now ${evaluation.verdict}. Blast $${evaluation.blastUsd}.`,
      });
      continue;
    }

    if (receipt && sameControls(receipt.controls, action.controls) && decision !== "open") continue;
    const evaluation = evaluatePolicy(scenario, action.controls, payload);
    if (action.type === "approve" && evaluation.verdict === "block") continue;

    decision = action.type === "approve" ? "approved" : "rejected";
    receipt = {
      id: `rcpt-${scenario.id}-${step}-${decision}`,
      scenarioId: scenario.id,
      tool: scenario.tool,
      verdict: evaluation.verdict,
      decision,
      reasons: evaluation.reasons,
      blastUsd: evaluation.blastUsd,
      controls: { ...action.controls },
      payload: { ...payload },
      loggedPayload: evaluation.loggedPayload,
    };
    steps.push({
      id: `${action.type}-${step}`,
      kind: action.type,
      title: decision === "approved" ? "Approved" : "Rejected",
      detail: `${evaluation.verdict} recorded as ${decision}. Receipt ${receipt.id}.`,
    });
  }

  const stale = Boolean(receipt && !sameControls(receipt.controls, controls));

  return {
    payload,
    decision: stale ? "open" : decision,
    steps,
    receipt,
    stale,
    evaluation: evaluatePolicy(scenario, controls, payload),
  };
}

export function canApprove(snapshot: LabSnapshot): boolean {
  return snapshot.decision === "open" && snapshot.evaluation.verdict !== "block";
}

export function canReject(snapshot: LabSnapshot): boolean {
  return snapshot.decision === "open";
}

export function gateStatus(snapshot: LabSnapshot): GateStatus {
  if (snapshot.decision === "approved") return "approved";
  if (snapshot.decision === "rejected") return "rejected";
  if (snapshot.evaluation.verdict === "block") return "blocked";
  if (snapshot.evaluation.verdict === "pause") return "pending";
  return "approved";
}
