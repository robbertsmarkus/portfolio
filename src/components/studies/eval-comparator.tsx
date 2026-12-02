"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { FixtureNote, Stat } from "@/components/ui";
import { useLabReset } from "@/components/use-lab-reset";
import {
  MODEL_LABEL,
  MODEL_SHORT,
  costDeltaPerThousand,
  evalCases,
  materialize,
  summarize,
  type EvalCategory,
  type ModelId,
} from "@/lib/evals";
import { cx, formatMs, formatPercent, formatUsd } from "@/lib/utils";

const categoryLabel: Record<EvalCategory, string> = {
  tools: "Choosing the right action",
  json: "Reading the record correctly",
  guardrail: "Refusing an unsafe request",
  routing: "Fast enough for the job",
};

const models: ModelId[] = ["sonnet", "haiku", "hybrid"];

export function EvalComparator({ mode = "full" }: { mode?: "mini" | "full" }) {
  const [model, setModel] = useState<ModelId>("hybrid");
  const [cursor, setCursor] = useState(evalCases.length);
  const [running, setRunning] = useState(false);
  const [selectedId, setSelectedId] = useState("case-12");
  const reduce = useReducedMotion();
  const summary = summarize(model, cursor);
  const delta = costDeltaPerThousand(model, cursor);
  const selected = evalCases.find((item) => item.id === selectedId) ?? evalCases[0];

  useEffect(() => {
    if (!running) return;
    if (cursor >= evalCases.length) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(() => setCursor((value) => value + 1), 240);
    return () => window.clearTimeout(timer);
  }, [running, cursor]);

  function reset() {
    setRunning(false);
    setCursor(evalCases.length);
    setModel("hybrid");
    setSelectedId("case-12");
  }

  useLabReset(mode === "full", reset);

  function runSuite() {
    if (reduce) {
      setRunning(false);
      setCursor(evalCases.length);
      return;
    }
    setCursor(0);
    setRunning(true);
  }

  if (mode === "mini") {
    return (
      <div className="space-y-3">
        <FixtureNote>12 business scenarios</FixtureNote>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Model">
          {models.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={model === id}
              onClick={() => setModel(id)}
              className={cx(
                "rounded-full border px-2.5 py-1 text-xs",
                model === id ? "border-cobalt text-ink" : "border-line text-muted",
              )}
            >
              {MODEL_SHORT[id]}
            </button>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted">
          {formatPercent(summary.passRate)} accurate · {formatUsd(summary.costPerThousand)} per 1,000 runs
        </p>
      </div>
    );
  }

  const progress = evalCases.length === 0 ? 0 : Math.round((cursor / evalCases.length) * 100);
  const resolved = selected ? materialize(selected, model) : null;
  const revealed = selected ? evalCases.findIndex((item) => item.id === selected.id) < cursor : false;

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FixtureNote>Sample company · no live model spend</FixtureNote>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">R resets</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="seg" role="group" aria-label="Model">
          {models.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={model === id}
              onClick={() => {
                setModel(id);
                const fail = evalCases.find((item) => !materialize(item, id).pass);
                if (fail) setSelectedId(fail.id);
              }}
            >
              {MODEL_SHORT[id]}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-solid btn-sm" onClick={runSuite} disabled={running}>
          {running ? "Running" : "Run comparison"}
        </button>
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-3 text-xs text-muted">
          <span>
            {cursor}/{evalCases.length} scenarios scored
          </span>
          <span className="font-mono tabular-nums">{progress}%</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="h-full rounded-full bg-cobalt" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Accuracy" value={cursor === 0 ? "idle" : formatPercent(summary.passRate)} tone="emerald" />
        <Stat label="Typical slow reply" value={cursor === 0 ? "idle" : formatMs(summary.p95)} tone="cobalt" />
        <Stat label="Cost vs. careful model" value={cursor === 0 ? "idle" : formatUsd(delta)} tone={delta < 0 ? "emerald" : "ink"} />
      </dl>
      <p className="text-sm leading-relaxed text-muted">
        {MODEL_LABEL[model]}. Cost is per 1,000 runs against the careful model. Routine work can move to the faster
        option. The cases that protect the business stay on the stronger one.
      </p>
      <div className="space-y-3">
        {summary.byCategory.map((row) => (
          <div key={row.category}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-ink">{categoryLabel[row.category]}</span>
              <span className="font-mono text-xs tabular-nums text-muted">
                {row.total === 0 ? "queued" : `${row.passed}/${row.total}`}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div className="h-full rounded-full bg-emerald" style={{ width: `${Math.round(row.passRate * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div>
        <h3 className="text-sm font-medium text-ink">Technical detail</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Per-scenario pass or fail, speed, tokens, and cost. A miss shows the expected result beside what came back.
          {model === "hybrid" ? " Routing adds 18ms and keeps the price of the model it chose." : null}
        </p>
      </div>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0 overflow-x-auto rounded-2xl border border-line">
          <table className="data-table min-w-[36rem]">
            <thead>
              <tr>
                <th>Case</th>
                <th>Set</th>
                <th>Judge</th>
                <th>Latency</th>
                <th>Tokens</th>
                <th>Cost / 1k</th>
              </tr>
            </thead>
            <tbody>
              {evalCases.map((item, index) => {
                const result = materialize(item, model);
                const visible = index < cursor;
                const active = item.id === selected?.id;
                return (
                  <tr
                    key={item.id}
                    className={cx(active && "bg-cobalt/5", !visible && "text-faint")}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <td>
                      <button type="button" className="text-left text-ink" onClick={() => setSelectedId(item.id)}>
                        {item.name}
                      </button>
                    </td>
                    <td className="font-mono text-xs text-faint">{item.category}</td>
                    <td className={cx("font-medium", !visible ? "text-faint" : result.pass ? "text-emerald" : "text-coral")}>
                      {visible ? (result.pass ? "Pass" : "Fail") : "Queued"}
                    </td>
                    <td className="font-mono text-xs tabular-nums text-muted">
                      {visible ? formatMs(result.latencyMs) : "--"}
                    </td>
                    <td className="font-mono text-xs tabular-nums text-muted">{visible ? result.tokens : "--"}</td>
                    <td className="font-mono text-xs tabular-nums text-muted">
                      {visible ? formatUsd(result.cost * 1000) : "--"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {selected && resolved ? (
          <div className="min-w-0 rounded-2xl border border-line bg-canvas/40 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cobalt">{selected.id}</p>
            <h3 className="mt-1 text-base font-medium text-ink">{selected.name}</h3>
            <p className="mt-2 text-sm text-muted">{categoryLabel[selected.category]}</p>
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-faint">Assertion · {selected.assertion}</p>
            {revealed ? (
              <>
                <p className={cx("mt-3 text-sm font-medium", resolved.pass ? "text-emerald" : "text-coral")}>
                  {resolved.pass ? "Pass" : "Fail"}
                  {model === "hybrid" ? ` · routed to ${MODEL_SHORT[resolved.seat]}` : null}
                </p>
                <dl className="mt-3 grid grid-cols-3 gap-2">
                  <Stat label="Latency" value={formatMs(resolved.latencyMs)} />
                  <Stat label="Tokens" value={String(resolved.tokens)} />
                  <Stat label="Cost / 1k" value={formatUsd(resolved.cost * 1000)} />
                </dl>
                <div className="mt-3">
                  <DiffBlock expected={resolved.expected} actual={resolved.actual} failed={!resolved.pass} />
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">Queued. Run the suite to score this case.</p>
            )}
          </div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {cursor} of {evalCases.length} cases scored for {MODEL_LABEL[model]}.
      </p>
    </div>
  );
}

function DiffBlock({ expected, actual, failed }: { expected: string; actual: string; failed: boolean }) {
  if (!failed) {
    return (
      <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed text-emerald">
        {actual}
      </pre>
    );
  }
  return (
    <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed">
      <div className="text-faint">expected</div>
      <div className="text-emerald">{expected}</div>
      <div className="mt-2 text-faint">actual</div>
      <div className="text-coral">{actual}</div>
    </pre>
  );
}
