"use client";

import { useState } from "react";
import { evalCases, MODEL_LABEL, summarize, type EvalCategory, type ModelId } from "@/lib/evals";
import { FixtureNote, Stat } from "@/components/ui";
import { cx, formatMs, formatPercent, formatUsd } from "@/lib/utils";

const categoryLabel: Record<EvalCategory, string> = {
  grounding: "Grounding",
  sql: "SQL accuracy",
  injection: "Injection resistance",
};

export function EvalComparator({ mode = "full" }: { mode?: "mini" | "full" }) {
  const [model, setModel] = useState<ModelId>("sonnet");
  const summary = summarize(model);
  const other = summarize(model === "sonnet" ? "haiku" : "sonnet");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FixtureNote>{mode === "mini" ? "25 golden cases" : "Fixture judge · no model call"}</FixtureNote>
        <div className="seg" role="group" aria-label="Model">
          {(["sonnet", "haiku"] as const).map((id) => (
            <button key={id} type="button" aria-pressed={model === id} onClick={() => setModel(id)}>
              {MODEL_LABEL[id]}
            </button>
          ))}
        </div>
      </div>
      <dl className={cx("grid grid-cols-2 gap-2", mode === "full" && "sm:grid-cols-4")}>
        <Stat label="Pass rate" value={formatPercent(summary.passRate)} tone="emerald" />
        <Stat label="p95" value={formatMs(summary.p95)} tone="cobalt" />
        <Stat label="p50" value={formatMs(summary.p50)} />
        <Stat label="Fixture cost" value={formatUsd(summary.cost)} />
      </dl>
      {mode === "mini" ? (
        <p className="text-xs leading-relaxed text-muted">
          {summary.passed}/{summary.total} pass. The other seat is {formatPercent(other.passRate)} at p95{" "}
          {formatMs(other.p95)}.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {summary.byCategory.map((row) => (
              <div key={row.category}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-ink">{categoryLabel[row.category]}</span>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {row.passed}/{row.total}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-emerald"
                    style={{ width: `${Math.round(row.passRate * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-muted">
            {summary.passed} of {summary.total} cases pass. p95 is {formatMs(summary.p95)} against{" "}
            {formatMs(other.p95)} for {MODEL_LABEL[other.model]}. Token total {summary.tokens.toLocaleString("en-US")}{" "}
            at the fixture rate.
          </p>
          <div className="min-w-0 overflow-x-auto rounded-2xl border border-line">
            <table className="data-table min-w-[640px]">
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Set</th>
                  <th>Judge</th>
                  <th>Latency</th>
                  <th>Tokens</th>
                </tr>
              </thead>
              <tbody>
                {evalCases.map((item) => {
                  const result = item[model];
                  return (
                    <tr key={item.id}>
                      <td className="text-ink">{item.name}</td>
                      <td className="font-mono text-xs text-faint">{item.category}</td>
                      <td className={cx("font-medium", result.pass ? "text-emerald" : "text-coral")}>
                        {result.pass ? "Pass" : "Fail"}
                      </td>
                      <td className="font-mono text-xs tabular-nums text-muted">{formatMs(result.latencyMs)}</td>
                      <td className="font-mono text-xs tabular-nums text-muted">{result.tokens}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
