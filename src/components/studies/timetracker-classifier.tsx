"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { fixtureById, fixtures, pipeline, type FixtureWindow } from "@/lib/classifier";
import { FixtureNote } from "@/components/ui";
import { cx } from "@/lib/utils";

export function TimeTrackerClassifier({ mode = "full" }: { mode?: "mini" | "full" }) {
  const [activeId, setActiveId] = useState(fixtures[0]?.id ?? "figma");
  const active = fixtureById(activeId);
  const [shown, setShown] = useState(active.summary);
  const reduce = useReducedMotion();
  const first = useRef(true);

  useEffect(() => {
    const fixture = fixtureById(activeId);
    if (first.current) {
      first.current = false;
      setShown(fixture.summary);
      return;
    }
    if (reduce || !fixture.uncertain) {
      setShown(fixture.summary);
      return;
    }
    let index = 0;
    setShown("");
    const timer = window.setInterval(() => {
      index += 3;
      setShown(fixture.summary.slice(0, index));
      if (index >= fixture.summary.length) window.clearInterval(timer);
    }, 16);
    return () => window.clearInterval(timer);
  }, [activeId, reduce]);

  if (mode === "mini") {
    return (
      <div className="space-y-3">
        <FixtureNote>On device · synthetic windows</FixtureNote>
        <div className="flex flex-wrap gap-1.5">
          {fixtures.map((fixture) => (
            <button
              key={fixture.id}
              type="button"
              aria-pressed={fixture.id === activeId}
              onClick={() => setActiveId(fixture.id)}
              className={cx(
                "rounded-full border px-2.5 py-1 text-xs",
                fixture.id === activeId ? "border-cobalt text-ink" : "border-line text-muted",
              )}
            >
              {fixture.app}
            </button>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted">
          <span className="text-emerald">{active.bucket}.</span> {active.rule}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-line bg-glass">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-coral" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald" />
        <span className="ml-2 font-mono text-[11px] text-faint">TimeTracker · local fixtures</span>
      </div>
      <div className="space-y-5 p-4 sm:p-5">
        <FixtureNote>No window on this machine is read</FixtureNote>
        <div className="flex flex-wrap gap-2">
          {fixtures.map((fixture) => (
            <button
              key={fixture.id}
              type="button"
              aria-pressed={fixture.id === activeId}
              onClick={() => setActiveId(fixture.id)}
              className={cx(
                "rounded-full border px-3 py-1.5 text-sm",
                fixture.id === activeId ? "border-cobalt text-ink" : "border-line text-muted",
              )}
            >
              {fixture.app}
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {pipeline.map((step, index) => {
            const state = hopState(active, index);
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
            <span className="pill pill-emerald">{active.bucket}</span>
            {active.uncertain ? <span className="pill pill-amber">Stream</span> : <span className="pill pill-cobalt">Rule only</span>}
          </div>
          <p className="mt-3 font-mono text-xs text-faint">{active.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink">{active.rule}</p>
          <p className="mt-3 min-h-16 text-sm leading-relaxed text-muted" aria-live="polite">
            {shown}
            {shown.length < active.summary.length ? <span className="text-cobalt"> ▍</span> : null}
          </p>
        </div>
      </div>
    </div>
  );
}

function hopState(fixture: FixtureWindow, index: number): { border: string; text: string } {
  if (index === 3 && !fixture.uncertain) {
    return { border: "border-line", text: "text-faint" };
  }
  if (index === 3 && fixture.uncertain) {
    return { border: "border-amber", text: "text-amber" };
  }
  return { border: "border-emerald/40", text: "text-ink" };
}
