"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { agentById, agentNodes, agentTrace, type AgentId } from "@/lib/agents";
import { FixtureNote } from "@/components/ui";
import { cx } from "@/lib/utils";

const seats: AgentId[] = ["lead", "catalog", "ops", "draft", "gate"];

export function AgentMapSurface({ mode = "full" }: { mode?: "mini" | "full" }) {
  const [selected, setSelected] = useState<AgentId>("gate");
  const [gate, setGate] = useState<"pending" | "approved" | "rejected">("pending");
  const [cursor, setCursor] = useState(agentTrace.length);
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();
  const agent = agentById(selected);
  const visible = agentTrace.slice(0, cursor);

  useEffect(() => {
    if (!playing) return;
    if (cursor >= agentTrace.length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setCursor((value) => value + 1), 700);
    return () => window.clearTimeout(timer);
  }, [playing, cursor]);

  function replay() {
    if (reduce) {
      setCursor(agentTrace.length);
      setPlaying(false);
      return;
    }
    setPlaying(true);
    setCursor(0);
  }

  if (mode === "mini") {
    return (
      <div className="space-y-3">
        <FixtureNote>Tap a seat</FixtureNote>
        <div className="grid grid-cols-3 gap-1.5">
          {seats.map((id) => {
            const node = agentById(id);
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
                {node.name}
              </button>
            );
          })}
        </div>
        <p className="text-xs leading-relaxed text-muted">{agent.scope}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FixtureNote>Northline Supply Co. · fixture trace · no network</FixtureNote>
        <span className={cx("pill", gate === "approved" ? "pill-emerald" : gate === "rejected" ? "pill-coral" : "pill-amber")}>
          Gate {gate}
        </span>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex justify-center">
            <Seat id="lead" selected={selected} gate={gate} onSelect={setSelected} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["catalog", "ops", "draft"] as const).map((id) => (
              <Seat key={id} id={id} selected={selected} gate={gate} onSelect={setSelected} />
            ))}
          </div>
          <div className="flex justify-center">
            <Seat id="gate" selected={selected} gate={gate} onSelect={setSelected} />
          </div>
          <p className="text-center font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            Lead delegates · workers cannot send
          </p>
        </div>
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-line bg-canvas/40 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cobalt">{agent.model}</p>
            <h3 className="mt-1 text-lg font-medium text-ink">{agent.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{agent.scope}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {agent.tools.map((tool) => (
                <li key={tool} className="chip">
                  {tool}
                </li>
              ))}
            </ul>
            {selected === "gate" ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-ink">Blast radius: 1 email · 12 SKU mentions · 0 catalog writes</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-approve btn-sm"
                    disabled={gate !== "pending"}
                    onClick={() => setGate("approved")}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-reject btn-sm"
                    disabled={gate !== "pending"}
                    onClick={() => setGate("rejected")}
                  >
                    Reject
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGate("pending")}>
                    Reset
                  </button>
                </div>
              </div>
            ) : null}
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
                  setCursor((value) => Math.min(agentTrace.length, value + 1));
                }}
              >
                Step
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setPlaying(false);
                  setCursor(agentTrace.length);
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
                  <li key={`${event.t}-${event.agent}`} className="rounded-xl border border-line px-3 py-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-cobalt">
                        {agentById(event.agent).name}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-faint">{event.t}</span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{event.text}</p>
                  </li>
                ))
              )}
            </ol>
          </div>
        </div>
      </div>
      <p className="sr-only">Seats in this map: {agentNodes.map((node) => node.name).join(", ")}.</p>
    </div>
  );
}

function Seat({
  id,
  selected,
  gate,
  onSelect,
}: {
  id: AgentId;
  selected: AgentId;
  gate: "pending" | "approved" | "rejected";
  onSelect: (id: AgentId) => void;
}) {
  const node = agentById(id);
  const active = selected === id;
  const gateClass =
    id !== "gate"
      ? ""
      : gate === "approved"
        ? "text-emerald"
        : gate === "rejected"
          ? "text-coral"
          : "text-amber";
  const border = active
    ? "border-cobalt"
    : id === "gate"
      ? gate === "approved"
        ? "border-emerald"
        : gate === "rejected"
          ? "border-coral"
          : "border-amber"
      : "border-line";

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(id)}
      className={cx("w-full max-w-[11rem] rounded-2xl border bg-canvas/50 px-3 py-3 text-left", border)}
    >
      <span className={cx("block text-sm font-medium", gateClass || "text-ink")}>{node.name}</span>
      <span className="mt-1 block font-mono text-[10px] uppercase leading-tight tracking-[0.08em] text-faint">
        {node.model}
      </span>
    </button>
  );
}
