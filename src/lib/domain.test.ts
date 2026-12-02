import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { agentTrace } from "@/lib/agents";
import { approvalQueue, canDecide, initialStatus, nextStatus } from "@/lib/approvals";
import { siteConfig } from "@/lib/config";
import { fixtures } from "@/lib/classifier";
import { craftFilters, craftStudies, filterCraft, getCraft } from "@/lib/craft";
import { evalCases, summarize } from "@/lib/evals";
import { getWork, workStudies } from "@/lib/work";

describe("site config", () => {
  it("uses the public fallbacks when env vars are empty", () => {
    expect(siteConfig.bookingFallback).toBe("https://calendar.app.google/RNH2sCRmV5oj3M1UA");
    expect(siteConfig.siteFallback).toBe("https://themarkusrobberts.com");
    if (!process.env.NEXT_PUBLIC_BOOKING_URL?.trim()) {
      expect(siteConfig.bookingUrl).toBe(siteConfig.bookingFallback);
    }
    if (!process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
      expect(siteConfig.url).toBe(siteConfig.siteFallback);
    }
  });
});

describe("eval fixture", () => {
  it("scores 25 cases with a stable Sonnet and Haiku gap", () => {
    expect(evalCases).toHaveLength(25);
    const sonnet = summarize("sonnet");
    const haiku = summarize("haiku");
    expect(sonnet.passed).toBe(24);
    expect(sonnet.passRate).toBeCloseTo(0.96);
    expect(sonnet.p50).toBe(1980);
    expect(sonnet.p95).toBe(2900);
    expect(haiku.passed).toBe(21);
    expect(haiku.p50).toBe(540);
    expect(haiku.p95).toBe(880);
    expect(haiku.p95).toBeLessThan(sonnet.p95);
    expect(haiku.cost).toBeLessThan(sonnet.cost);
    expect(sonnet.byCategory.reduce((sum, row) => sum + row.total, 0)).toBe(25);
  });
});

describe("approval gate", () => {
  it("blocks the customer export and records a single decision", () => {
    const blocked = approvalQueue.find((item) => item.id === "export");
    expect(blocked?.blocked).toBe(true);
    if (!blocked) throw new Error("missing export fixture");
    expect(initialStatus(blocked)).toBe("blocked");
    expect(canDecide("blocked", "approve")).toBe(false);
    expect(nextStatus("blocked", "approve")).toBe("blocked");
    expect(nextStatus("pending", "approve")).toBe("approved");
    expect(nextStatus("pending", "reject")).toBe("rejected");
    expect(nextStatus("approved", "reject")).toBe("approved");
  });
});

describe("routes", () => {
  it("publishes unique craft and work slugs", () => {
    expect(new Set(craftStudies.map((study) => study.slug)).size).toBe(craftStudies.length);
    expect(new Set(workStudies.map((study) => study.slug)).size).toBe(workStudies.length);
    expect(getCraft("missing")).toBeUndefined();
    expect(getWork("missing")).toBeUndefined();
    for (const filter of craftFilters) {
      if (filter === "All") expect(filterCraft(filter)).toHaveLength(craftStudies.length);
      else expect(filterCraft(filter).length).toBeGreaterThan(0);
    }
    expect(agentTrace.at(-1)?.agent).toBe("gate");
    expect(fixtures.every((fixture) => fixture.summary.length > 40)).toBe(true);
  });
});

describe("copy guard", () => {
  it("keeps synthetic copy free of forbidden names and em dashes", () => {
    const files = walk(path.join(process.cwd(), "src")).concat(path.join(process.cwd(), "README.md"));
    const problems: string[] = [];
    for (const file of files) {
      if (file.endsWith(".test.ts")) continue;
      const text = readFileSync(file, "utf8");
      if (text.includes("—")) problems.push(`${file} contains an em dash`);
      if (/delmonte/i.test(text)) problems.push(`${file} names Delmonte`);
      if (/proud as punch/i.test(text)) problems.push(`${file} names Proud as Punch`);
      if (/\bvisas?\b/i.test(text)) problems.push(`${file} mentions a visa`);
    }
    expect(problems).toEqual([]);
  });
});

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    if (/\.(ts|tsx|css|md|svg|mjs)$/.test(name)) return [full];
    return [];
  });
}
