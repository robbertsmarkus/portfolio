export type FocusBucket = "Deep work" | "Collaboration" | "Meeting" | "Dropped";
export type Hop = "rule" | "fallback" | "drop";

export type FixtureWindow = {
  id: string;
  app: string;
  title: string;
  rule: string;
  bucket: FocusBucket;
  confidence: number;
  secret: boolean;
  summary: string;
};

export type Decision = {
  hop: Hop;
  bucket: FocusBucket;
  confidence: number;
  latencyMs: number;
  tokens: number;
  reason: string;
};

export type TimelineMark = {
  minute: number;
  label: string;
  fixtureId: string;
};

export type Telemetry = {
  seen: number;
  rule: number;
  fallback: number;
  dropped: number;
  tokens: number;
  latencyMs: number;
  meanConfidence: number;
};

export const pipeline = [
  { id: "capture", label: "Notice the app", detail: "Which app is in front. This stays on the machine." },
  { id: "rules", label: "File it locally", detail: "Obvious work is recorded without asking a model." },
  { id: "redact", label: "Drop secrets", detail: "Password prompts never leave the device." },
  { id: "stream", label: "Ask only if unsure", detail: "An ambiguous moment is the only one that would be summarized." },
] as const;

export const fixtures: FixtureWindow[] = [
  {
    id: "figma",
    app: "Figma",
    title: "Northline packaging / label v3",
    rule: "Design tool bundle. Title matches a known fixture file.",
    bucket: "Deep work",
    confidence: 0.96,
    secret: false,
    summary:
      "Design session on the Northline packaging file. The rule score clears a normal threshold, so the window title stays in SQLite and no snippet is built.",
  },
  {
    id: "xcode",
    app: "Xcode",
    title: "TimeTracker / Classifier.swift",
    rule: "Editor bundle. Path contains the classifier source.",
    bucket: "Deep work",
    confidence: 0.93,
    secret: false,
    summary:
      "Engineering session in Classifier.swift. Local rule match on the Xcode bundle. The window title stays on device.",
  },
  {
    id: "slack",
    app: "Slack",
    title: "#warehouse-northline",
    rule: "Communication bundle. The channel title is a weak task signal.",
    bucket: "Collaboration",
    confidence: 0.58,
    secret: false,
    summary:
      "Slack is open on the warehouse channel. Under a 0.75 threshold the rule marks collaboration, then a redacted channel label is the fallback hop. Message bodies stay local.",
  },
  {
    id: "calendar",
    app: "Calendar",
    title: "Working session / agent handoff",
    rule: "Calendar bundle during a busy block.",
    bucket: "Meeting",
    confidence: 0.91,
    secret: false,
    summary:
      "Calendar holds a working session. Meeting bundles short-circuit the model when the score clears the threshold. The block is logged with the fixture title.",
  },
  {
    id: "notes",
    app: "Notes",
    title: "Eval rubric scratch",
    rule: "Notes bundle with a weak title signal.",
    bucket: "Deep work",
    confidence: 0.44,
    secret: false,
    summary:
      "Notes is open on an eval rubric. The title is ambiguous, so a threshold of 0.75 sends a redacted first line to the fallback hop and files the block as writing.",
  },
  {
    id: "keychain",
    app: "Keychain Access",
    title: "northline-fixture-token",
    rule: "Password-manager bundle. Dropped before the threshold check.",
    bucket: "Dropped",
    confidence: 0.99,
    secret: true,
    summary:
      "The title matches a credential prompt. The rule drops it on device. No snippet is built, and the fallback hop does not run.",
  },
];

export const timeline: TimelineMark[] = [
  { minute: 0, label: "09:00", fixtureId: "figma" },
  { minute: 25, label: "09:25", fixtureId: "slack" },
  { minute: 40, label: "09:40", fixtureId: "xcode" },
  { minute: 70, label: "10:10", fixtureId: "calendar" },
  { minute: 95, label: "10:35", fixtureId: "notes" },
  { minute: 120, label: "11:00", fixtureId: "keychain" },
  { minute: 135, label: "11:15", fixtureId: "xcode" },
  { minute: 160, label: "11:40", fixtureId: "slack" },
];

export const defaultThreshold = 0.75;
export const timelineEnd = timeline.at(-1)?.minute ?? 0;

export function fixtureById(id: string): FixtureWindow {
  const fixture = fixtures.find((item) => item.id === id);
  if (!fixture) throw new Error(`Unknown fixture: ${id}`);
  return fixture;
}

export function classify(fixture: FixtureWindow, threshold: number): Decision {
  if (fixture.secret) {
    return {
      hop: "drop",
      bucket: "Dropped",
      confidence: fixture.confidence,
      latencyMs: 4,
      tokens: 0,
      reason: "Secret bundle. Dropped before the threshold check.",
    };
  }
  if (fixture.confidence >= threshold) {
    return {
      hop: "rule",
      bucket: fixture.bucket,
      confidence: fixture.confidence,
      latencyMs: 6,
      tokens: 0,
      reason: "Rule score clears the threshold. The model is not called.",
    };
  }
  return {
    hop: "fallback",
    bucket: fixture.bucket,
    confidence: fixture.confidence,
    latencyMs: 240,
    tokens: 180,
    reason: "Rule score is under the threshold. The next hop would be a redacted snippet. This lab shows the fixture sentence locally.",
  };
}

export function marksUntil(minute: number): TimelineMark[] {
  const capped = Math.max(0, Math.min(timelineEnd, minute));
  const reached = timeline.filter((mark) => mark.minute <= capped);
  return reached.length > 0 ? reached : [timeline[0]!];
}

export function activeMark(minute: number): TimelineMark {
  const marks = marksUntil(minute);
  return marks.at(-1) ?? timeline[0]!;
}

export function telemetry(minute: number, threshold: number): Telemetry {
  const marks = marksUntil(minute);
  const decisions = marks.map((mark) => classify(fixtureById(mark.fixtureId), threshold));
  const mean =
    decisions.reduce((sum, decision) => sum + decision.confidence, 0) / Math.max(1, decisions.length);
  return {
    seen: decisions.length,
    rule: decisions.filter((decision) => decision.hop === "rule").length,
    fallback: decisions.filter((decision) => decision.hop === "fallback").length,
    dropped: decisions.filter((decision) => decision.hop === "drop").length,
    tokens: decisions.reduce((sum, decision) => sum + decision.tokens, 0),
    latencyMs: decisions.reduce((sum, decision) => sum + decision.latencyMs, 0),
    meanConfidence: mean,
  };
}

export function classifierSnippet(threshold: number): string {
  return `func classify(window: WindowContext, threshold: Double) -> Decision {
  if window.isSecret { return .drop }
  let score = ruleScore(window)
  if score >= ${threshold.toFixed(2)} { return .local(score) }
  return .fallback(redact(window))
}`;
}
