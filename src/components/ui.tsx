import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

const tones = {
  ink: "text-ink",
  cobalt: "text-cobalt",
  emerald: "text-emerald",
  amber: "text-amber",
  coral: "text-coral",
} as const;

export function Stat({
  label,
  value,
  tone = "ink",
}: {
  label: string;
  value: string;
  tone?: keyof typeof tones;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-canvas/45 px-3 py-2">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{label}</p>
      <p className={cx("mt-1 font-sans text-lg tabular-nums leading-none", tones[tone])}>{value}</p>
    </div>
  );
}

export function FixtureNote({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{children}</p>;
}

export function SectionIntro({
  kicker,
  title,
  body,
  id,
}: {
  kicker: string;
  title: string;
  body: string;
  id?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="section-kicker">{kicker}</p>
      <h2 id={id} className="mt-3 font-serif text-3xl font-light tracking-[-0.03em] text-ink sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-muted">{body}</p>
    </div>
  );
}
