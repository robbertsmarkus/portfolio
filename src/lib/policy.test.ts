import { describe, expect, it } from "vitest";
import {
  canApprove,
  canReject,
  defaultControls,
  diffPayload,
  evaluatePolicy,
  projectLab,
  scenarioById,
  type PolicyControls,
} from "@/lib/policy";

const open: PolicyControls = { thresholdUsd: 500, requireHuman: false, strictRedaction: false };
const signed: PolicyControls = { thresholdUsd: 500, requireHuman: true, strictRedaction: false };
const strict: PolicyControls = { thresholdUsd: 500, requireHuman: false, strictRedaction: true };

describe("policy evaluation", () => {
  it("pauses, passes, and blocks the refund from the same payload", () => {
    const refund = scenarioById("refund");
    expect(evaluatePolicy(refund, defaultControls, refund.payload).verdict).toBe("block");
    expect(evaluatePolicy(refund, signed, refund.payload).verdict).toBe("pause");
    expect(evaluatePolicy(refund, open, refund.payload).verdict).toBe("pass");
    expect(evaluatePolicy(refund, { ...open, thresholdUsd: 100 }, refund.payload).verdict).toBe("pause");
    expect(evaluatePolicy(refund, strict, refund.payload).verdict).toBe("block");
  });

  it("derives blast from the edited payload", () => {
    const refund = scenarioById("refund");
    const cheap = { ...refund.payload, amountUsd: 80, customerEmail: "" };
    const evaluation = evaluatePolicy(refund, open, cheap);
    expect(evaluation.blastUsd).toBe(80);
    expect(evaluation.verdict).toBe("pass");

    const price = scenarioById("price");
    expect(evaluatePolicy(price, open, price.payload).blastUsd).toBe(672);
    expect(evaluatePolicy(price, open, price.payload).verdict).toBe("pause");
    expect(evaluatePolicy(price, { ...open, thresholdUsd: 800 }, price.payload).verdict).toBe("pass");
    expect(evaluatePolicy(price, { ...signed, thresholdUsd: 800 }, price.payload).verdict).toBe("pause");
    expect(evaluatePolicy(price, strict, price.payload).verdict).toBe("pause");
  });

  it("blocks a bulk webhook over the ceiling and passes under it once the secret is gone", () => {
    const webhook = scenarioById("webhook");
    expect(evaluatePolicy(webhook, strict, webhook.payload).verdict).toBe("block");
    expect(evaluatePolicy(webhook, open, webhook.payload).verdict).toBe("block");
    expect(evaluatePolicy(webhook, open, webhook.payload).blastUsd).toBe(2400);

    const cleared = { ...webhook.payload, destinations: 10, signingSecret: "" };
    expect(evaluatePolicy(webhook, open, cleared).verdict).toBe("pass");
    expect(evaluatePolicy(webhook, signed, cleared).verdict).toBe("pause");
    expect(evaluatePolicy(webhook, { ...open, thresholdUsd: 3000 }, { ...webhook.payload, signingSecret: "" }).verdict).toBe(
      "pass",
    );
  });
});

describe("policy trace", () => {
  it("refuses approve on a block, records one decision, and diffs an edit", () => {
    const refund = scenarioById("refund");
    const blocked = projectLab(refund, defaultControls, [{ type: "approve", controls: defaultControls }]);
    expect(blocked.decision).toBe("open");
    expect(blocked.receipt).toBeNull();
    expect(blocked.steps.map((step) => step.kind)).toEqual(["propose"]);
    expect(canApprove(blocked)).toBe(false);
    expect(canReject(blocked)).toBe(true);

    const rejected = projectLab(refund, defaultControls, [
      { type: "reject", controls: defaultControls },
      { type: "reject", controls: defaultControls },
    ]);
    expect(rejected.decision).toBe("rejected");
    expect(rejected.receipt?.id).toBe("rcpt-refund-1-rejected");
    expect(rejected.steps.filter((step) => step.kind === "reject")).toHaveLength(1);

    const edited = { ...refund.payload, amountUsd: 120, customerEmail: "" };
    const snapshot = projectLab(refund, open, [
      { type: "edit", payload: edited, controls: open },
      { type: "approve", controls: open },
    ]);
    expect(snapshot.evaluation.verdict).toBe("pass");
    expect(snapshot.decision).toBe("approved");
    expect(snapshot.receipt?.decision).toBe("approved");
    expect(snapshot.stale).toBe(false);
    const changed = diffPayload(refund.payload, snapshot.evaluation.loggedPayload).filter((line) => line.op === "change");
    expect(changed.map((line) => line.key).sort()).toEqual(["amountUsd", "customerEmail"]);
  });

  it("keeps a receipt when later controls drift", () => {
    const price = scenarioById("price");
    const snapshot = projectLab(price, open, [{ type: "approve", controls: { ...open, thresholdUsd: 800 } }]);
    expect(snapshot.receipt?.decision).toBe("approved");
    expect(snapshot.stale).toBe(true);
    expect(snapshot.decision).toBe("open");
    expect(canApprove(snapshot)).toBe(true);

    const refund = scenarioById("refund");
    const blocked = projectLab(refund, defaultControls, [{ type: "approve", controls: open }]);
    expect(blocked.receipt?.verdict).toBe("pass");
    expect(blocked.stale).toBe(true);
    expect(blocked.evaluation.verdict).toBe("block");
    expect(canApprove(blocked)).toBe(false);
    expect(canReject(blocked)).toBe(true);
  });
});
