import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { agentTrace } from "@/lib/agents";
import sitemap from "@/app/sitemap";
import { siteConfig, themeFromCookie } from "@/lib/config";
import { activeCapsuleSegment, capsuleHighlightIndex, capsuleHomeHref, capsuleSegments, themeToggleLabel } from "@/lib/capsule";
import { heroPlacement } from "@/lib/sheets";
import { fixtures } from "@/lib/classifier";
import { adjacentCraft, craftFilters, craftStudies, filterCraft, getCraft } from "@/lib/craft";
import { evalCases, summarize } from "@/lib/evals";
import { defaultControls, evaluatePolicy, scenarioById } from "@/lib/policy";
import { homeFlagships, homeImpact, homeProof } from "@/lib/home";
import { getWork, workStudies } from "@/lib/work";

const emDash = String.fromCharCode(0x2014);

describe("site config", () => {
  it("uses the public fallbacks when env vars are empty", () => {
    expect(siteConfig.bookingFallback).toBe("https://calendar.app.google/RNH2sCRmV5oj3M1UA");
    expect(siteConfig.siteFallback).toBe("https://themarkusrobberts.xyz");
    if (!process.env.NEXT_PUBLIC_BOOKING_URL?.trim()) {
      expect(siteConfig.bookingUrl).toBe(siteConfig.bookingFallback);
    }
    if (!process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
      expect(siteConfig.url).toBe(siteConfig.siteFallback);
    }
  });

  it("defaults to light unless the theme cookie is dark", () => {
    expect(themeFromCookie(undefined)).toBe("light");
    expect(themeFromCookie("")).toBe("light");
    expect(themeFromCookie("light")).toBe("light");
    expect(themeFromCookie("dark")).toBe("dark");
  });

  it("offers roles, not a contract line", () => {
    expect(siteConfig.availability).toBe("Available for roles · Nashville, TN");
    expect(siteConfig.availability.toLowerCase()).not.toContain("fractional");
  });
});

describe("capsule navigation", () => {
  it("keeps home inside the capsule and marks the active route", () => {
    expect(capsuleSegments).toEqual(["home", "craft", "work", "theme", "book"]);
    expect(capsuleHomeHref).toBe("/");
    expect(activeCapsuleSegment("/")).toBe("home");
    expect(capsuleHighlightIndex("/")).toBe(0);
    expect(activeCapsuleSegment("/craft")).toBe("craft");
    expect(activeCapsuleSegment("/craft/approval-queue")).toBe("craft");
    expect(capsuleHighlightIndex("/craft/eval-comparator")).toBe(1);
    expect(activeCapsuleSegment("/work")).toBe("work");
    expect(activeCapsuleSegment("/work/timetracker")).toBe("work");
    expect(capsuleHighlightIndex("/work/agent-map")).toBe(2);
    expect(capsuleHighlightIndex("/missing")).toBeNull();
    expect(themeToggleLabel("light")).toBe("Switch to dark");
    expect(themeToggleLabel("dark")).toBe("Switch to light");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((url) => url.includes("/nav-lab"))).toBe(false);
  });
});

describe("hero reveal", () => {
  it("pins only the hero unless motion is reduced", () => {
    expect(heroPlacement(false)).toEqual({ position: "sticky", top: "0px" });
    expect(heroPlacement(true)).toEqual({ position: "relative", top: "auto" });
  });

  it("keeps one rounded overview sheet and flat bands below it", () => {
    const css = readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
    const page = readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf8");
    const stack = readFileSync(path.join(process.cwd(), "src/components/sheet-stack.tsx"), "utf8");
    expect(page).toContain("band-overview");
    expect(page).toContain("band-impact");
    expect(page).toContain("band-work");
    expect(page).toContain("band-close");
    expect(page).not.toContain("data-sheet");
    expect(page).not.toContain("sheet-2");
    expect(page).not.toContain("sheet-3");
    expect(page).not.toContain("sheet-4");
    expect(css).toContain(".band-overview");
    expect(css).toContain("border-top-left-radius: 32px;");
    expect(css).toContain("#f7f3ec");
    expect(css).toContain("#14171c");
    expect(css).toContain("#111317");
    expect(css).not.toContain(".sheet-2");
    expect(css).not.toContain(".sheet-3");
    expect(css).not.toContain(".sheet-4");
    expect(stack).toContain("heroPlacement");
    expect(stack).toContain(".hero-layer");
    expect(stack).not.toContain("[data-sheet]");
    expect(stack).not.toContain("scale(");
  });
});

describe("eval fixture", () => {
  it("scores 12 cases with a stable Sonnet, Haiku, and hybrid gap", () => {
    expect(evalCases).toHaveLength(12);
    const sonnet = summarize("sonnet");
    const haiku = summarize("haiku");
    const hybrid = summarize("hybrid");
    expect(sonnet.passed).toBe(9);
    expect(sonnet.p50).toBe(1410);
    expect(sonnet.p95).toBe(1680);
    expect(haiku.passed).toBe(7);
    expect(haiku.p95).toBe(420);
    expect(haiku.p95).toBeLessThan(sonnet.p95);
    expect(haiku.cost).toBeLessThan(sonnet.cost);
    expect(hybrid.passed).toBe(11);
    expect(hybrid.cost).toBeLessThan(sonnet.cost);
    expect(hybrid.cost).toBeGreaterThan(haiku.cost);
    expect(sonnet.byCategory.reduce((sum, row) => sum + row.total, 0)).toBe(12);
  });
});

describe("approval gate", () => {
  it("blocks a sensitive refund under the default policy", () => {
    const refund = scenarioById("refund");
    const evaluation = evaluatePolicy(refund, defaultControls, refund.payload);
    expect(evaluation.verdict).toBe("block");
    expect(evaluation.redactedKeys).toContain("customerEmail");
    expect(evaluation.loggedPayload.customerEmail).toBe("[redacted]");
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
    expect(agentTrace.at(-1)?.node).toBe("gate");
    expect(fixtures).toHaveLength(6);
    expect(fixtures.every((fixture) => fixture.summary.length > 40)).toBe(true);
    expect(adjacentCraft("agent-map-surface").previous).toBeUndefined();
    expect(adjacentCraft("agent-map-surface").next?.slug).toBe("eval-comparator");
    expect(adjacentCraft("timetracker-classifier").next).toBeUndefined();
    expect(adjacentCraft("approval-queue").next?.slug).toBe("timetracker-classifier");
  });
});

describe("homepage narrative", () => {
  const homepageFiles = [
    "src/app/page.tsx",
    "src/components/home-hero.tsx",
    "src/components/home-overview.tsx",
    "src/components/home-impact.tsx",
    "src/components/home-work.tsx",
    "src/components/session-cta.tsx",
    "src/lib/home.ts",
  ];

  it("keeps the homepage sections and links each example to a real route", () => {
    expect(homeProof).toHaveLength(3);
    expect(homeImpact).toHaveLength(4);
    expect(homeFlagships.map((item) => item.href)).toEqual([
      "/craft/approval-queue",
      "/craft/eval-comparator",
      "/work/agent-map",
      "/work/timetracker",
    ]);
    for (const item of homeFlagships) {
      const slug = item.href.split("/").at(-1) ?? "";
      if (item.href.startsWith("/craft/")) expect(getCraft(slug)?.slug).toBe(slug);
      else expect(getWork(slug)?.slug).toBe(slug);
    }
    const page = readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf8");
    expect(page).toContain('id="overview"');
    expect(page).toContain('id="why-ai"');
    expect(page).toContain('id="work"');
    expect(page).not.toContain("CraftGrid");
    expect(page).not.toContain("Thesis");
    const craft = readFileSync(path.join(process.cwd(), "src/app/craft/page.tsx"), "utf8");
    expect(craft).toContain("CraftBrowser");
    expect(craftStudies).toHaveLength(4);
  });

  it("keeps lab jargon off the homepage", () => {
    const banned = [/postgres/i, /sonnet/i, /haiku/i, /keychain/i, /northline supply co/i];
    const problems: string[] = [];
    for (const file of homepageFiles) {
      const text = readFileSync(path.join(process.cwd(), file), "utf8");
      for (const pattern of banned) {
        if (pattern.test(text)) problems.push(`${file} matches ${pattern}`);
      }
    }
    expect(problems).toEqual([]);
    expect(siteConfig.positioning.toLowerCase()).not.toContain("postgres");
    expect(siteConfig.availability).toBe("Available for roles · Nashville, TN");
  });
});

describe("copy guard", () => {
  it("keeps synthetic copy free of forbidden names and em dashes", () => {
    const files = walk(path.join(process.cwd(), "src")).concat(path.join(process.cwd(), "README.md"));
    const problems: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      if (text.includes(emDash)) problems.push(`${file} contains an em dash`);
      if (file.endsWith(".test.ts")) continue;
      if (/fractional/i.test(text)) problems.push(`${file} still says fractional`);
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
