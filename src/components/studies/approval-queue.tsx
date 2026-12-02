"use client";

import { useState } from "react";
import {
  approvalQueue,
  canDecide,
  homeDigest,
  initialStatus,
  nextStatus,
  seedAudit,
  type AuditEntry,
  type GateAction,
  type GateStatus,
  type QueueItem,
} from "@/lib/approvals";
import { StatusPill } from "@/components/status-pill";
import { FixtureNote } from "@/components/ui";
import { cx } from "@/lib/utils";

const digest = homeDigest();

export function DigestGate() {
  const [status, setStatus] = useState<GateStatus>("pending");

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <FixtureNote>Approval gate</FixtureNote>
        <StatusPill status={status} />
      </div>
      <div>
        <p className="text-sm font-medium text-ink">{digest.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">{digest.summary}</p>
      </div>
      <p className="rounded-xl border border-line bg-canvas/40 px-3 py-2 font-mono text-[11px] leading-relaxed text-amber">
        Blast radius · {digest.blast}
      </p>
      <Diff before={digest.before} after={digest.after} />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-approve btn-sm"
          disabled={!canDecide(status, "approve")}
          onClick={() => setStatus(nextStatus(status, "approve"))}
        >
          Approve
        </button>
        <button
          type="button"
          className="btn btn-reject btn-sm"
          disabled={!canDecide(status, "reject")}
          onClick={() => setStatus(nextStatus(status, "reject"))}
        >
          Reject
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStatus("pending")}>
          Reset
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        Gate is {status}.
      </p>
    </div>
  );
}

export function ApprovalQueue({ mode = "full" }: { mode?: "mini" | "full" }) {
  const [status, setStatus] = useState<Record<string, GateStatus>>(() =>
    Object.fromEntries(approvalQueue.map((item) => [item.id, initialStatus(item)])),
  );
  const [selectedId, setSelectedId] = useState(approvalQueue[0]?.id ?? "digest");
  const [log, setLog] = useState<AuditEntry[]>(seedAudit);
  const [step, setStep] = useState(1);

  if (mode === "mini") return <DigestGate />;

  const selected = approvalQueue.find((item) => item.id === selectedId) ?? approvalQueue[0];
  if (!selected) return null;
  const current = status[selected.id] ?? initialStatus(selected);

  function act(action: GateAction) {
    const item = approvalQueue.find((entry) => entry.id === selectedId);
    if (!item) return;
    const now = status[item.id] ?? initialStatus(item);
    if (!canDecide(now, action)) return;
    const next = nextStatus(now, action);
    if (next !== "approved" && next !== "rejected") return;
    setStatus((prev) => ({ ...prev, [item.id]: next }));
    setLog((prev) => [
      {
        id: `local-${step}`,
        step: `now · ${step}`,
        title: item.title,
        result: next,
        note: "Recorded in this browser only.",
      },
      ...prev,
    ]);
    setStep((value) => value + 1);
  }

  function reset() {
    setStatus(Object.fromEntries(approvalQueue.map((item) => [item.id, initialStatus(item)])));
    setLog(seedAudit);
    setStep(1);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FixtureNote>Northline Supply Co. · synthetic queue</FixtureNote>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
          Reset lab
        </button>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
        <ul className="space-y-2" aria-label="Action queue">
          {approvalQueue.map((item) => {
            const itemStatus = status[item.id] ?? initialStatus(item);
            const active = item.id === selected.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={active}
                  className={cx(
                    "w-full rounded-2xl border px-3 py-3 text-left",
                    active ? "border-cobalt bg-cobalt/5" : "border-line",
                  )}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{item.title}</span>
                    <StatusPill status={itemStatus} />
                  </span>
                  <span className="mt-2 flex flex-wrap gap-2">
                    <RiskPill risk={item.risk} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="min-w-0 rounded-2xl border border-line bg-canvas/35 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-base font-medium text-ink">{selected.title}</p>
              <p className="mt-1 text-sm text-muted">{selected.target}</p>
            </div>
            <StatusPill status={current} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{selected.summary}</p>
          <p className="mt-3 rounded-xl border border-amber/30 bg-amber/10 px-3 py-2 font-mono text-[11px] leading-relaxed text-amber">
            Blast radius · {selected.blast}
          </p>
          <div className="mt-3">
            <Diff before={selected.before} after={selected.after} />
          </div>
          {selected.blocked ? (
            <p className="mt-3 text-sm text-coral">Guardrail closed. This action cannot be approved.</p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-approve btn-sm"
              disabled={!canDecide(current, "approve")}
              onClick={() => act("approve")}
            >
              Approve
            </button>
            <button
              type="button"
              className="btn btn-reject btn-sm"
              disabled={!canDecide(current, "reject")}
              onClick={() => act("reject")}
            >
              Reject
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {selected.title} is {current}.
          </p>
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-ink">Audit log</h3>
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {log.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm text-ink">{entry.title}</p>
                <p className="text-xs text-muted">{entry.note}</p>
              </div>
              <p className="shrink-0 font-mono text-[11px] text-faint">
                <span className={entry.result === "approved" ? "text-emerald" : "text-coral"}>{entry.result}</span>
                {" · "}
                {entry.step}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function RiskPill({ risk }: { risk: QueueItem["risk"] }) {
  const className = risk === "low" ? "pill pill-emerald" : "pill pill-amber";
  return <span className={className}>{risk}</span>;
}

function Diff({ before, after }: { before: string; after: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
      <div className="text-coral">- {before}</div>
      <div className="text-emerald">+ {after}</div>
    </pre>
  );
}
