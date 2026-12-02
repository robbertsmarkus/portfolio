export type FocusBucket = "Deep work" | "Collaboration" | "Meeting";

export type FixtureWindow = {
  id: string;
  app: string;
  title: string;
  rule: string;
  bucket: FocusBucket;
  uncertain: boolean;
  summary: string;
};

export const pipeline = [
  { id: "capture", label: "Capture", detail: "Frontmost app and window title, on device." },
  { id: "rules", label: "Rules", detail: "Bundle id and title keywords decide the easy cases." },
  { id: "redact", label: "Redact", detail: "Password managers and keychain prompts never leave the machine." },
  { id: "stream", label: "Stream", detail: "A short redacted snippet is summarized only when the rule is unsure." },
] as const;

export const fixtures: FixtureWindow[] = [
  {
    id: "figma",
    app: "Figma",
    title: "Northline packaging / label v3",
    rule: "Design tool bundle. Title matches a known fixture file.",
    bucket: "Deep work",
    uncertain: false,
    summary:
      "Design session on the Northline packaging file. The rule engine files this as deep work from the Figma bundle id, so no snippet is sent to a model.",
  },
  {
    id: "xcode",
    app: "Xcode",
    title: "TimeTracker / Classifier.swift",
    rule: "Editor bundle. Path contains the classifier source.",
    bucket: "Deep work",
    uncertain: false,
    summary:
      "Engineering session in Classifier.swift. Local rule match on the Xcode bundle. The window title stays in SQLite on device.",
  },
  {
    id: "slack",
    app: "Slack",
    title: "#warehouse-northline",
    rule: "Communication bundle. Channel title is not enough to name the task.",
    bucket: "Collaboration",
    uncertain: true,
    summary:
      "Slack is open on the warehouse channel. The rule marks collaboration, then a redacted channel label is streamed into a one-line summary. Message bodies stay local.",
  },
  {
    id: "calendar",
    app: "Calendar",
    title: "Working session / agent handoff",
    rule: "Calendar bundle during a busy block.",
    bucket: "Meeting",
    uncertain: false,
    summary:
      "Calendar holds a working session. Meeting bundles short-circuit the model. The block is logged as a meeting with the fixture title.",
  },
  {
    id: "notes",
    app: "Notes",
    title: "Eval rubric scratch",
    rule: "Notes bundle with a weak title signal.",
    bucket: "Deep work",
    uncertain: true,
    summary:
      "Notes is open on an eval rubric. The title is ambiguous, so the stream sees a redacted first line and files the block as writing under deep work.",
  },
];

export function fixtureById(id: string): FixtureWindow {
  const fixture = fixtures.find((item) => item.id === id);
  if (!fixture) throw new Error(`Unknown fixture: ${id}`);
  return fixture;
}
