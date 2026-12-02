"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { FixtureNote } from "@/components/ui";
import { useLabReset } from "@/components/use-lab-reset";
import {
  advance,
  graphEdges,
  latestFor,
  nodeById,
  topologyNodes,
  totalLatency,
  traceFor,
  visibleTrace,
  type Fault,
  type NodeId,
  type StepStatus,
} from "@/lib/agents";
import { cx, formatMs } from "@/lib/utils";

const faultLabel: Record<Fault, string> = {
  none: "Normal day",
  "mcp-timeout": "Service timeout",
  guardrail: "Safety stop",
};

const previewIds: NodeId[] = ["coordinator", "catalog", "postgres", "gate"];

export function AgentMapSurface({ mode = "full" }: { mode?: "mini" | "full" }) {
  const [fault, setFault] = useState<Fault>("none");
  const [cursor, setCursor] = useState(traceFor("none").length);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<NodeId>("gate");
  const reduce = useReducedMotion();
  const visible = visibleTrace(fault, cursor);
  const step = latestFor(fault, cursor, selected);
  const node = nodeById(selected);

  useEffect(() => {
    if (!playing) return;
    if (cursor >= traceFor(fault).length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setCursor((value) => advance(fault, value)), 700);
    return () => window.clearTimeout(timer);
  }, [playing, cursor, fault]);

  function reset() {
    setPlaying(false);
    setFault("none");
    setCursor(traceFor("none").length);
    setSelected("gate");
  }

  useLabReset(mode === "full", reset);

  function replay() {
    if (reduce) {
      setPlaying(false);
      setCursor(traceFor(fault).length);
      return;
    }
    setPlaying(true);
    setCursor(0);
  }

  function chooseFault(next: Fault) {
    setPlaying(false);
    setFault(next);
    setCursor(traceFor(next).length);
  }

  if (mode === "mini") {
    const preview = nodeById(selected);
    return (
      <div className="space-y-3">
        <FixtureNote>Tap a step</FixtureNote>
        <div className="grid grid-cols-2 gap-1.5">
          {previewIds.map((id) => {
            const item = nodeById(id);
            const active = selected === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(id)}
                className={cx(
                  "rounded-lg border px-2 py-1.5 text-left text-xs",
                  active ? "border-cobalt text-ink" : "border-line text-muted",
                )}
              >
                {item.name}
              </button>
            );
          })}
        </div>
        <p className="text-xs leading-relaxed text-muted">{preview.scope}</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FixtureNote>Northline Supply Co. · sample run · nothing is sent</FixtureNote>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">R resets</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="What if">
          {(Object.keys(faultLabel) as Fault[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={fault === id}
              onClick={() => chooseFault(id)}
              className={cx(
                "rounded-full border px-3 py-1.5 text-sm",
                fault === id ? "border-cobalt bg-cobalt/10 text-ink" : "border-line text-muted",
              )}
            >
              {faultLabel[id]}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted">
          {formatMs(totalLatency(fault, cursor))} so far
        </span>
      </div>
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="min-w-0">
          <div className="relative mx-auto aspect-square w-full max-w-xl lg:aspect-[5/4]">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-line" aria-hidden="true">
              {graphEdges.map(([from, to]) => {
                const a = nodeById(from);
                const b = nodeById(to);
                return (
                  <line
                    key={`${from}-${to}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="currentColor"
                    strokeWidth="0.35"
                  />
                );
              })}
            </svg>
            {topologyNodes.map((item) => {
              const latest = latestFor(fault, cursor, item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected === item.id}
                  onClick={() => setSelected(item.id)}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  className={cx(
                    "absolute z-10 w-[4.6rem] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-canvas px-1.5 py-2 text-center shadow-sm lg:w-24",
                    nodeBorder(latest?.status, selected === item.id),
                  )}
                >
                  <span className="block text-[11px] font-medium leading-tight text-ink">{item.name}</span>
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
                    {latest ? latest.status : item.kind}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            Lookup, then a draft, then a person. A stall or a safety stop recovers without sending.
          </p>
        </div>
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-line bg-canvas/40 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cobalt">
              {node.kind} · {node.model}
            </p>
            <h3 className="mt-1 text-lg font-medium text-ink">{node.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{node.scope}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {node.tools.map((tool) => (
                <li key={tool} className="chip">
                  {tool}
                </li>
              ))}
            </ul>
            {step ? (
              <div className="mt-4 space-y-2 border-t border-line pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusText status={step.status} />
                  <span className="font-mono text-[11px] tabular-nums text-faint">{formatMs(step.latencyMs)}</span>
                </div>
                <p className="text-sm text-ink">{step.title}</p>
                <p className="text-sm leading-relaxed text-muted">{step.context}</p>
                <p className="font-mono text-[11px] text-cobalt">Passed to · {step.handoff}</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Technical detail</p>
                <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed text-ink">
                  {JSON.stringify(step.payload, null, 2)}
                </pre>
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">Not reached yet in this run.</p>
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-ghost btn-sm" onClick={replay}>
                Replay
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setPlaying(false);
                  setCursor((value) => advance(fault, value));
                }}
              >
                Step
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setPlaying(false);
                  setCursor(traceFor(fault).length);
                }}
              >
                Show end
              </button>
            </div>
            <ol className="mt-3 max-h-72 space-y-2 overflow-auto pr-1" aria-live="polite">
              {visible.length === 0 ? (
                <li className="text-sm text-muted">Replay armed. The run has not started.</li>
              ) : (
                visible.map((event) => (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(event.node)}
                      className="w-full rounded-xl border border-line px-3 py-2 text-left"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-cobalt">
                          {nodeById(event.node).name}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-faint">{event.status}</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{event.title}</p>
                    </button>
                  </li>
                ))
              )}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function nodeBorder(status: StepStatus | undefined, selected: boolean): string {
  if (selected) return "border-cobalt";
  if (status === "blocked") return "border-coral";
  if (status === "fallback" || status === "retry") return "border-amber";
  if (status === "ok") return "border-emerald/50";
  return "border-line";
}

function StatusText({ status }: { status: StepStatus }) {
  const className =
    status === "blocked" ? "pill pill-coral" : status === "ok" ? "pill pill-emerald" : "pill pill-amber";
  return <span className={className}>{status}</span>;
}
