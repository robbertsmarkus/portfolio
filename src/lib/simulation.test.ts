import { describe, expect, it } from "vitest";
import { advance, latestFor, totalLatency, traceFor, visibleTrace } from "@/lib/agents";
import { classify, defaultThreshold, fixtureById, telemetry, timeline, timelineEnd } from "@/lib/classifier";

describe("topology simulation", () => {
  it("ends the nominal run at the gate and replays a prefix", () => {
    const nominal = traceFor("none");
    expect(nominal.at(-1)?.node).toBe("gate");
    expect(new Set(nominal.map((step) => step.node))).toEqual(
      new Set(["coordinator", "catalog", "ops", "draft", "postgres", "notion", "github", "gate"]),
    );
    expect(visibleTrace("none", 3)).toHaveLength(3);
    expect(advance("none", nominal.length)).toBe(nominal.length);
    expect(advance("none", 0)).toBe(1);
    expect(latestFor("none", 2, "github")).toBeNull();
    expect(latestFor("none", nominal.length, "postgres")?.status).toBe("ok");
    expect(totalLatency("none", nominal.length)).toBe(nominal.reduce((sum, step) => sum + step.latencyMs, 0));
  });

  it("retries a connector timeout and then falls back to cache", () => {
    const trace = traceFor("mcp-timeout");
    const retry = trace.findIndex((step) => step.status === "retry");
    const fallback = trace.findIndex((step) => step.status === "fallback" && step.node === "catalog");
    expect(retry).toBeGreaterThan(-1);
    expect(fallback).toBeGreaterThan(retry);
    expect(trace.some((step) => step.status === "blocked")).toBe(false);
    expect(trace.at(-1)?.node).toBe("gate");
    expect(latestFor("mcp-timeout", trace.length, "catalog")?.payload.source).toBe("cache");
  });

  it("blocks a guardrail miss and then retries a safe draft", () => {
    const trace = traceFor("guardrail");
    const blocked = trace.findIndex((step) => step.status === "blocked");
    const retry = trace.findIndex((step, index) => index > blocked && step.node === "draft" && step.status === "retry");
    expect(blocked).toBeGreaterThan(-1);
    expect(retry).toBeGreaterThan(blocked);
    expect(trace.at(-1)?.node).toBe("gate");
    expect(trace.at(-1)?.status).toBe("ok");
  });
});

describe("classifier simulation", () => {
  it("drops secrets, and lets the threshold choose rule or fallback", () => {
    const keychain = fixtureById("keychain");
    expect(classify(keychain, 0).hop).toBe("drop");
    expect(classify(keychain, 0).tokens).toBe(0);

    const figma = fixtureById("figma");
    expect(classify(figma, defaultThreshold).hop).toBe("rule");
    expect(classify(figma, 0.99).hop).toBe("fallback");

    const notes = fixtureById("notes");
    expect(classify(notes, defaultThreshold).hop).toBe("fallback");
    expect(classify(notes, 0.4).hop).toBe("rule");
  });

  it("aggregates the afternoon timeline at the default threshold", () => {
    expect(timeline.map((mark) => mark.minute)).toEqual([...timeline.map((mark) => mark.minute)].sort((a, b) => a - b));
    const stats = telemetry(timelineEnd, defaultThreshold);
    expect(stats.seen).toBe(8);
    expect(stats.rule).toBe(4);
    expect(stats.fallback).toBe(3);
    expect(stats.dropped).toBe(1);
    expect(stats.tokens).toBe(540);
    expect(stats.latencyMs).toBe(748);
    expect(stats.meanConfidence).toBeCloseTo(0.79);
  });
});