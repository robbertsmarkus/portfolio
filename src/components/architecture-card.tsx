"use client";

import { useState } from "react";
import { cx } from "@/lib/utils";

const layers = [
  {
    id: "device",
    kicker: "Private by default",
    title: "The workday stays on the machine",
    body: "The app in front, and the window title, never need to leave the laptop. Secrets stay in the system keychain. This page does not read your machine.",
  },
  {
    id: "rules",
    kicker: "Local first",
    title: "Routine work is filed without AI",
    body: "Design, code, and meetings are obvious. Only an ambiguous moment is summarized, and only after private text is removed.",
  },
  {
    id: "core",
    kicker: "One record",
    title: "Approvals live in a small core",
    body: "Runs and sign-offs have one source of truth. This public site does not connect to it. What you see here is a sample.",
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
