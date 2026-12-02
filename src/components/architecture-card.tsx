"use client";

import { useState } from "react";
import { cx } from "@/lib/utils";

const layers = [
  {
    id: "device",
    kicker: "On device",
    title: "macOS Swift capture",
    body: "NSWorkspace and the focused window title land in local SQLite. Secrets stay in Keychain. This page does not read your machine.",
  },
  {
    id: "rules",
    kicker: "Before the model",
    title: "Rules, then a stream",
    body: "Bundle id and title keywords classify the obvious fixtures. A model sees a redacted snippet only when the rule is unsure.",
  },
  {
    id: "core",
    kicker: "Production core",
    title: "Serverless Postgres and MCP",
    body: "Neon holds runs and approvals. MCP tools are an allowlist. The public site stays on fixtures and does not open a connection.",
  },
] as const;

export function ArchitectureCard() {
  const [active, setActive] = useState<(typeof layers)[number]["id"]>("device");
  const layer = layers.find((item) => item.id === active) ?? layers[0];

  return (
    <div className="space-y-2">
      {layers.map((item) => {
        const selected = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected}
            onClick={() => setActive(item.id)}
            className={cx(
              "w-full rounded-xl border px-3 py-3 text-left",
              selected ? "border-cobalt bg-canvas/50" : "border-line",
            )}
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-cobalt">{item.kicker}</span>
            <span className="mt-1 block text-sm font-medium text-ink">{item.title}</span>
            {selected ? <span className="mt-2 block text-xs leading-relaxed text-muted">{layer.body}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
