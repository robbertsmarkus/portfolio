import { describe, expect, it } from "vitest";
import {
  clampCursor,
  costDeltaPerThousand,
  evalCases,
  materialize,
  routeCase,
  summarize,
} from "@/lib/evals";

describe("eval routing", () => {
  it("sends routing to Haiku, guardrails to Sonnet, and the rest to whoever already passes", () => {
    for (const item of evalCases) {
      const seat = routeCase(item);
      if (item.category === "routing") expect(seat).toBe("haiku");
      else if (item.category === "guardrail") expect(seat).toBe("sonnet");
      else expect(seat).toBe(item.haiku.pass ? "haiku" : "sonnet");
    }
  });

  it("adds router overhead only on the hybrid seat", () => {
    const sample = evalCases[0];
    if (!sample) throw new Error("missing case");
    expect(materialize(sample, "haiku").latencyMs).toBe(sample.haiku.latencyMs);
    expect(materialize(sample, "hybrid").latencyMs).toBe(sample.haiku.latencyMs + 18);
    expect(materialize(sample, "hybrid").seat).toBe("haiku");
  });
});

describe("eval scorecard", () => {
  it("locks accuracy, latency, and cost per 1,000 runs", () => {
    const sonnet = summarize("sonnet");
    const haiku = summarize("haiku");
    const hybrid = summarize("hybrid");

    expect(sonnet.passed).toBe(9);
    expect(sonnet.tokens).toBe(7150);
    expect(sonnet.p50).toBe(1410);
    expect(sonnet.p95).toBe(1680);
    expect(sonnet.costPerThousand).toBeCloseTo(107.25);

    expect(haiku.passed).toBe(7);
    expect(haiku.tokens).toBe(3640);
    expect(haiku.p50).toBe(340);
    expect(haiku.p95).toBe(420);
    expect(haiku.costPerThousand).toBeCloseTo(14.56);

    expect(hybrid.passed).toBe(11);
    expect(hybrid.tokens).toBe(5190);
    expect(hybrid.p50).toBe(428);
    expect(hybrid.p95).toBe(1618);
    expect(hybrid.costPerThousand).toBeCloseTo(59.37);
    expect(costDeltaPerThousand("hybrid")).toBeCloseTo(59.37 - 107.25);
    expect(costDeltaPerThousand("sonnet")).toBeCloseTo(0);
  });

  it("scores only the revealed prefix and exposes failure diffs", () => {
    expect(summarize("hybrid", 0).total).toBe(0);
    expect(summarize("hybrid", 0).p95).toBe(0);
    const prefix = summarize("hybrid", 3);
    expect(prefix.passed).toBe(3);
    expect(prefix.p50).toBe(378);
    expect(prefix.p95).toBe(1428);
    expect(clampCursor(99)).toBe(12);
    expect(clampCursor(-4)).toBe(0);

    const miss = evalCases.find((item) => item.id === "case-12");
    if (!miss) throw new Error("missing case 12");
    const resolved = materialize(miss, "hybrid");
    expect(resolved.pass).toBe(false);
    expect(resolved.actual).not.toBe(resolved.expected);
    expect(materialize(miss, "sonnet").actual).toBe(miss.expected);
    expect(materialize(miss, "sonnet").pass).toBe(false);
  });
});
