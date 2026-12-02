"use client";

import { FixtureNote, Stat } from "@/components/ui";
import { useLabReset } from "@/components/use-lab-reset";
import {
  activeMark,
  classifierSnippet,
  classify,
  defaultThreshold,
  fixtureById,
  fixtures,
  pipeline,
  telemetry,
  timeline,
  timelineEnd,
  type Hop,
} from "@/lib/classifier";
import { cx, formatMs, formatPercent } from "@/lib/utils";
import { useState } from "react";

export function TimeTrackerClassifier({ mode = "full" }: { mode?: "mini" | "full" }) {
  const [threshold, setThreshold] = useState(defaultThreshold);
  const [minute, setMinute] = useState(timelineEnd);
  const [previewId, setPreviewId] = useState(fixtures[0]?.id ?? "figma");
  const mark = activeMark(minute);
  const active = fixtureById(mark.fixtureId);
  const decision = classify(active, threshold);
  const stats = telemetry(minute, threshold);

  function reset() {
    setThreshold(defaultThreshold);
    setMinute(timelineEnd);
  }

  useLabReset(mode === "full", reset);

  if (mode === "mini") {
    const preview = fixtureById(previewId);
    const hop = classify(preview, defaultThreshold);
    return (
      <div className="space-y-3">
        <FixtureNote>Sample day · stays on device</FixtureNote>
        <div className="flex flex-wrap gap-1.5">
          {fixtures.map((fixture) => (
            <button
              key={fixture.id}
              type="button"
              aria-pressed={fixture.id === previewId}
              onClick={() => setPreviewId(fixture.id)}
              className={cx(
                "rounded-full border px-2.5 py-1 text-xs",
                fixture.id === previewId ? "border-cobalt text-ink" : "border-line text-muted",
              )}
            >
              {fixture.app}
            </button>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted">
          <span className="text-emerald">{hop.bucket}.</span> {hopWord(hop.hop)}.
        </p>
      </div>
    );
  }

  function jumpTo(id: string) {
    const found = timeline.find((item) => item.fixtureId === id);
    setMinute(found ? found.minute : 0);
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-[1.25rem] border border-line bg-glass">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-coral" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald" />
        <span className="ml-2 font-mono text-[11px] text-faint">TimeTracker · sample day</span>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.14em] text-faint">R resets</span>
      </div>
      <div className="space-y-5 p-4 sm:p-5">
        <FixtureNote>Your screen is not read. This is a sample day.</FixtureNote>
        <div className="flex flex-wrap gap-2">
          {fixtures.map((fixture) => (
            <button
              key={fixture.id}
              type="button"
              aria-pressed={fixture.id === active.id}
              onClick={() => jumpTo(fixture.id)}
              className={cx(
                "rounded-full border px-3 py-1.5 text-sm",
                fixture.id === active.id ? "border-cobalt text-ink" : "border-line text-muted",
              )}
            >
              {fixture.app}
            </button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block min-w-0">
            <span className="flex items-baseline justify-between gap-3 text-sm text-ink">
              How sure before we skip AI
              <span className="font-mono text-xs tabular-nums text-cobalt">{formatPercent(threshold)}</span>
            </span>
            <input
              className="lab-range mt-3"
              type="range"
              min={0.3}
              max={0.99}
              step={0.01}
              value={threshold}
              aria-label="How sure before we skip AI"
              onChange={(event) => setThreshold(Number(event.target.value))}
            />
            <span className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
              <span>More local</span>
              <span>More review</span>
            </span>
          </label>
          <label className="block min-w-0">
            <span className="flex items-baseline justify-between gap-3 text-sm text-ink">
              Workday
              <span className="font-mono text-xs tabular-nums text-cobalt">{mark.label}</span>
            </span>
            <input
              className="lab-range mt-3"
              type="range"
              min={0}
              max={timelineEnd}
              step={1}
              value={minute}
              aria-label="Workday"
              onChange={(event) => setMinute(Number(event.target.value))}
            />
            <span className="mt-2 flex justify-between font-mono text-[10px] text-faint">
              <span>{timeline[0]?.label}</span>
              <span>{timeline.at(-1)?.label}</span>
            </span>
          </label>
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {pipeline.map((step, index) => {
            const state = hopState(decision.hop, index);
            return (
              <div key={step.id} className={cx("rounded-xl border px-3 py-3", state.border)}>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">0{index + 1}</p>
                <p className={cx("mt-1 text-sm font-medium", state.text)}>{step.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{step.detail}</p>
              </div>
            );
          })}
        </div>
        <div className="rounded-2xl border border-line bg-canvas/40 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill pill-cobalt">{active.app}</span>
            <span className={decision.hop === "drop" ? "pill pill-coral" : "pill pill-emerald"}>{decision.bucket}</span>
            <span className={decision.hop === "rule" ? "pill pill-cobalt" : decision.hop === "drop" ? "pill pill-coral" : "pill pill-amber"}>
              {hopWord(decision.hop)}
            </span>
            <span className="pill">{formatPercent(decision.confidence)} certain</span>
          </div>
          <p className="mt-3 font-mono text-xs text-faint">{active.title}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{active.summary}</p>
          <details className="mt-3">
            <summary className="cursor-pointer text-sm text-cobalt">Technical detail</summary>
            <p className="mt-2 text-sm leading-relaxed text-ink">{active.rule}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{decision.reason}</p>
          </details>
        </div>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Moments" value={String(stats.seen)} />
          <Stat label="Filed locally" value={String(stats.rule)} tone="emerald" />
          <Stat label="Escalated" value={String(stats.fallback)} tone="amber" />
          <Stat label="Dropped" value={String(stats.dropped)} tone="coral" />
          <Stat label="Average certainty" value={formatPercent(stats.meanConfidence)} tone="cobalt" />
          <Stat label="Time spent" value={formatMs(stats.latencyMs)} />
          <Stat label="Model tokens" value={String(stats.tokens)} />
          <Stat label="Clock" value={mark.label} />
        </dl>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Technical detail</p>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed text-ink">
            {classifierSnippet(threshold)}
          </pre>
          <p className="mt-2 text-xs text-muted">{hopSentence(decision.hop)}</p>
        </div>
      </div>
    </div>
  );
}

function hopWord(hop: Hop): string {
  if (hop === "rule") return "Local";
  if (hop === "drop") return "Dropped";
  return "Escalated";
}

function hopSentence(hop: Hop): string {
  if (hop === "rule") return "This moment was filed on the device.";
  if (hop === "drop") return "This moment was dropped before it could leave.";
  return "This moment would be escalated.";
}

function hopState(hop: Hop, index: number): { border: string; text: string } {
  if (hop === "drop") {
    if (index === 0 || index === 2) return { border: "border-coral/50", text: "text-ink" };
    return { border: "border-line", text: "text-faint" };
  }
  if (hop === "rule") {
    if (index <= 1) return { border: "border-emerald/40", text: "text-ink" };
    return { border: "border-line", text: "text-faint" };
  }
  if (index === 3) return { border: "border-amber", text: "text-amber" };
  return { border: "border-emerald/40", text: "text-ink" };
}
