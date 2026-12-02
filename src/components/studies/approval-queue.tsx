"use client";

import { useState, type ReactNode } from "react";
import { StatusPill } from "@/components/status-pill";
import { FixtureNote } from "@/components/ui";
import { useLabReset } from "@/components/use-lab-reset";
import {
  canApprove,
  canReject,
  defaultControls,
  diffPayload,
  evaluatePolicy,
  gateStatus,
  projectLab,
  scenarioById,
  scenarios,
  samePayload,
  type LabAction,
  type PolicyControls,
  type ScenarioId,
  type ToolPayload,
  type Verdict,
} from "@/lib/policy";
import { cx } from "@/lib/utils";

const digestControls: PolicyControls = {
  thresholdUsd: 200,
  requireHuman: true,
  strictRedaction: false,
};

export function DigestGate() {
  const scenario = scenarioById("refund");
  const [actions, setActions] = useState<LabAction[]>([]);
  const snapshot = projectLab(scenario, digestControls, actions);
  const status = gateStatus(snapshot);

  function reset() {
    setActions([]);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <FixtureNote>Refund hold</FixtureNote>
        <StatusPill status={status} />
      </div>
      <div>
        <p className="text-sm font-medium text-ink">{scenario.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          ${snapshot.evaluation.blastUsd} at stake. Limit ${digestControls.thresholdUsd}. A person must sign.
        </p>
      </div>
      <p className="rounded-xl border border-line bg-canvas/40 px-3 py-2 text-xs leading-relaxed text-muted">
        {plainLead(snapshot.evaluation.verdict)}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-approve btn-sm"
          disabled={!canApprove(snapshot)}
          onClick={() => setActions((prev) => [...prev, { type: "approve", controls: digestControls }])}
        >
          Approve
        </button>
        <button
          type="button"
          className="btn btn-reject btn-sm"
          disabled={!canReject(snapshot)}
          onClick={() => setActions((prev) => [...prev, { type: "reject", controls: digestControls }])}
        >
          Reject
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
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
  const [scenarioId, setScenarioId] = useState<ScenarioId>("refund");
  const [controls, setControls] = useState<PolicyControls>(defaultControls);
  const [actions, setActions] = useState<LabAction[]>([]);
  const [draft, setDraft] = useState<ToolPayload>(scenarioById("refund").payload);
  const scenario = scenarioById(scenarioId);
  const snapshot = projectLab(scenario, controls, actions);
  const lines = diffPayload(scenario.payload, snapshot.evaluation.loggedPayload);
  const dirty = !samePayload(draft, snapshot.payload);

  function reset() {
    setScenarioId("refund");
    setControls(defaultControls);
    setActions([]);
    setDraft({ ...scenarioById("refund").payload });
  }

  useLabReset(mode === "full", reset);

  function selectScenario(id: ScenarioId) {
    setScenarioId(id);
    setActions([]);
    setDraft({ ...scenarioById(id).payload });
  }

  if (mode === "mini") {
    const mini = evaluatePolicy(scenario, defaultControls, scenario.payload);
    return (
      <div className="space-y-3">
        <FixtureNote>Three sample actions</FixtureNote>
        <div className="flex flex-wrap gap-1.5">
          {scenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === scenarioId}
              onClick={() => selectScenario(item.id)}
              className={cx(
                "rounded-full border px-2.5 py-1 text-xs",
                item.id === scenarioId ? "border-cobalt text-ink" : "border-line text-muted",
              )}
            >
              {item.short}
            </button>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted">
          <VerdictPill verdict={mini.verdict} /> <span className="ml-2">{plainLead(mini.verdict)}</span>
        </p>
      </div>
    );
  }

  function applyEdit() {
    if (!dirty) return;
    setActions((prev) => [...prev, { type: "edit", payload: { ...draft }, controls }]);
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FixtureNote>Northline Supply Co. · sample only · nothing is sent</FixtureNote>
        <div className="flex items-center gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">R resets</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
            Reset lab
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Scenarios">
        {scenarios.map((item) => {
          const active = item.id === scenarioId;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectScenario(item.id)}
              className={cx(
                "rounded-full border px-3 py-1.5 text-sm",
                active ? "border-cobalt bg-cobalt/10 text-ink" : "border-line text-muted",
              )}
            >
              {item.title}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-line bg-canvas/40 p-4" aria-live="polite">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-medium text-ink">{scenario.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{scenario.summary}</p>
          </div>
          <VerdictPill verdict={snapshot.evaluation.verdict} />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink">{plainLead(snapshot.evaluation.verdict)}</p>
        <p className="mt-2 font-mono text-[11px] text-amber">
          ${snapshot.evaluation.blastUsd} at stake · limit ${controls.thresholdUsd}
        </p>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm text-cobalt">Technical detail</summary>
          <ul className="mt-2 space-y-1">
            {snapshot.evaluation.reasons.map((reason) => (
              <li key={reason} className="text-sm leading-relaxed text-muted">
                {reason}
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="min-w-0 space-y-3 rounded-2xl border border-line p-4">
          <h3 className="text-sm font-medium text-ink">Decision rules</h3>
          <label className="block">
            <span className="flex items-baseline justify-between gap-3 text-sm text-ink">
              Dollar limit before sign-off
              <span className="font-mono text-xs tabular-nums text-cobalt">${controls.thresholdUsd}</span>
            </span>
            <input
              className="lab-range mt-3"
              type="range"
              min={0}
              max={3000}
              step={50}
              value={controls.thresholdUsd}
              aria-valuemin={0}
              aria-valuemax={3000}
              aria-valuenow={controls.thresholdUsd}
              aria-label="Dollar limit before sign-off"
              onChange={(event) =>
                setControls((prev) => ({ ...prev, thresholdUsd: Number(event.target.value) }))
              }
            />
            <span className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
              <span>Tighter</span>
              <span>Wider</span>
            </span>
          </label>
          <Toggle
            label="Require human sign-off"
            pressed={controls.requireHuman}
            onClick={() => setControls((prev) => ({ ...prev, requireHuman: !prev.requireHuman }))}
          />
          <Toggle
            label="Block if private data is still included"
            pressed={controls.strictRedaction}
            onClick={() => setControls((prev) => ({ ...prev, strictRedaction: !prev.strictRedaction }))}
          />
        </div>

        <div className="min-w-0 space-y-3 rounded-2xl border border-line p-4">
          <h3 className="text-sm font-medium text-ink">What would be sent</h3>
          <PayloadFields scenarioId={scenarioId} draft={draft} onChange={setDraft} />
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Technical trace</p>
          <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed text-ink">
            {JSON.stringify({ tool: scenario.tool, arguments: snapshot.evaluation.loggedPayload }, null, 2)}
          </pre>
          <DiffLines lines={lines} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost btn-sm" disabled={!dirty} onClick={applyEdit}>
              Apply edit
            </button>
            <button
              type="button"
              className="btn btn-approve btn-sm"
              disabled={!canApprove(snapshot)}
              onClick={() => setActions((prev) => [...prev, { type: "approve", controls }])}
            >
              Approve
            </button>
            <button
              type="button"
              className="btn btn-reject btn-sm"
              disabled={!canReject(snapshot)}
              onClick={() => setActions((prev) => [...prev, { type: "reject", controls }])}
            >
              Reject
            </button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-ink">Decision log</h3>
        <ol className="mt-3 space-y-2">
          {snapshot.steps.map((step, index) => (
            <li key={step.id} className="rounded-xl border border-line px-3 py-2">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-cobalt">
                  {String(index + 1).padStart(2, "0")} · {step.kind}
                </span>
              </div>
              <p className="mt-1 text-sm text-ink">{step.title}</p>
              <p className="text-xs leading-relaxed text-muted">{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>

      <ReceiptPanel
        receipt={snapshot.receipt}
        stale={snapshot.stale}
        liveVerdict={snapshot.evaluation.verdict}
        liveReasons={snapshot.evaluation.reasons}
      />
    </div>
  );
}

function PayloadFields({
  scenarioId,
  draft,
  onChange,
}: {
  scenarioId: ScenarioId;
  draft: ToolPayload;
  onChange: (payload: ToolPayload) => void;
}) {
  function setNumber(key: string, raw: string) {
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    onChange({ ...draft, [key]: value });
  }

  function setText(key: string, value: string) {
    onChange({ ...draft, [key]: value });
  }

  if (scenarioId === "refund") {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Amount (USD)">
          <input
            className="field"
            type="number"
            min={0}
            step={10}
            value={Number(draft.amountUsd)}
            onChange={(event) => setNumber("amountUsd", event.target.value)}
          />
        </Field>
        <Field label="Customer email">
          <input
            className="field"
            type="text"
            value={String(draft.customerEmail ?? "")}
            onChange={(event) => setText("customerEmail", event.target.value)}
          />
        </Field>
      </div>
    );
  }

  if (scenarioId === "price") {
    return (
      <Field label="New price (USD)">
        <input
          className="field"
          type="number"
          min={0}
          step={0.1}
          value={Number(draft.toUsd)}
          onChange={(event) => setNumber("toUsd", event.target.value)}
        />
      </Field>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Field label="Partners to notify">
        <input
          className="field"
          type="number"
          min={0}
          step={10}
          value={Number(draft.destinations)}
          onChange={(event) => setNumber("destinations", event.target.value)}
        />
      </Field>
      <Field label="Secret in the request">
        <input
          className="field"
          type="text"
          value={String(draft.signingSecret ?? "")}
          onChange={(event) => setText("signingSecret", event.target.value)}
        />
      </Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">{label}</span>
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

function Toggle({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-left"
    >
      <span className="text-sm text-ink">{label}</span>
      <span className={pressed ? "pill pill-emerald" : "pill"}>{pressed ? "On" : "Off"}</span>
    </button>
  );
}

function plainLead(verdict: Verdict): string {
  if (verdict === "block") return "Stopped. Revenue or customer trust is at risk.";
  if (verdict === "pause") return "Held for a person before anything is sent.";
  return "Clear to proceed inside the current rules.";
}

function VerdictPill({ verdict }: { verdict: Verdict }) {
  const className =
    verdict === "pass" ? "pill pill-emerald" : verdict === "pause" ? "pill pill-amber" : "pill pill-coral";
  const label = verdict === "pass" ? "Pass" : verdict === "pause" ? "Pause" : "Block";
  return <span className={className}>{label}</span>;
}

function DiffLines({ lines }: { lines: ReturnType<typeof diffPayload> }) {
  return (
    <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed">
      {lines.map((line) => {
        if (line.op === "same") {
          return (
            <div key={line.key} className="text-faint">
              {"  "}
              {line.key}: {line.before}
            </div>
          );
        }
        if (line.op === "add") {
          return (
            <div key={line.key} className="text-emerald">
              + {line.key}: {line.after}
            </div>
          );
        }
        if (line.op === "remove") {
          return (
            <div key={line.key} className="text-coral">
              - {line.key}: {line.before}
            </div>
          );
        }
        return (
          <div key={line.key}>
            <div className="text-coral">
              - {line.key}: {line.before}
            </div>
            <div className="text-emerald">
              + {line.key}: {line.after}
            </div>
          </div>
        );
      })}
    </pre>
  );
}

function ReceiptPanel({
  receipt,
  stale,
  liveVerdict,
  liveReasons,
}: {
  receipt: ReturnType<typeof projectLab>["receipt"];
  stale: boolean;
  liveVerdict: Verdict;
  liveReasons: string[];
}) {
  if (!receipt && liveVerdict !== "block") {
    return (
      <div className="rounded-2xl border border-dashed border-line px-4 py-3 text-sm text-muted">
        No receipt yet. A hold waits for approve or reject. A clear action can still be confirmed.
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="rounded-2xl border border-coral/40 bg-coral/10 p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-coral">Audit receipt · blocked</p>
        <p className="mt-2 text-sm text-ink">Nothing was sent. {liveReasons[0]}</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 rounded-2xl border border-line bg-canvas/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cobalt">Audit receipt · technical trace</p>
        {stale ? <span className="pill pill-amber">Stale</span> : <span className="pill pill-emerald">Current</span>}
      </div>
      <pre className="mt-3 max-w-full overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-ink">
        {receipt.id}
        {"\n"}
        tool {receipt.tool}
        {"\n"}
        verdict {receipt.verdict}
        {"\n"}
        decision {receipt.decision}
        {"\n"}
        blast ${receipt.blastUsd}
        {"\n"}
        ceiling ${receipt.controls.thresholdUsd}
        {"\n"}
        sign-off {receipt.controls.requireHuman ? "on" : "off"}
        {"\n"}
        redaction {receipt.controls.strictRedaction ? "strict" : "off"}
        {"\n"}
        {receipt.reasons.join(" ")}
      </pre>
      {stale ? (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          The rules changed after this receipt. Current result: {liveVerdict}. Decide again to replace it.
        </p>
      ) : null}
    </div>
  );
}
