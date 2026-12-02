import Link from "next/link";
import type { ComponentType } from "react";
import type { CraftStudy } from "@/lib/craft";
import { AgentMapSurface } from "@/components/studies/agent-map-surface";
import { ApprovalQueue } from "@/components/studies/approval-queue";
import { EvalComparator } from "@/components/studies/eval-comparator";
import { TimeTrackerClassifier } from "@/components/studies/timetracker-classifier";

const washBySlug: Record<string, string> = {
  "approval-queue": "wash-amber",
  "eval-comparator": "wash-teal",
  "agent-map-surface": "wash-slate",
  "timetracker-classifier": "wash-plum",
};

const previews: Record<string, ComponentType<{ mode?: "mini" | "full" }>> = {
  "agent-map-surface": AgentMapSurface,
  "eval-comparator": EvalComparator,
  "approval-queue": ApprovalQueue,
  "timetracker-classifier": TimeTrackerClassifier,
};

export function CraftCard({ study }: { study: CraftStudy }) {
  const Preview = previews[study.slug];

  return (
    <article className={`glass-card wash ${washBySlug[study.slug] ?? ""} flex h-full flex-col p-4 sm:p-5`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-[11px] tabular-nums text-faint">{study.date}</p>
        <p className="text-right font-mono text-[10px] uppercase tracking-[0.12em] text-cobalt">{study.outcome}</p>
      </div>
      <h3 className="relative mt-3 font-serif text-2xl font-light tracking-[-0.02em] text-ink">
        <Link href={`/craft/${study.slug}`} className="hover:text-cobalt">
          {study.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{study.summary}</p>
      <div className="mt-4 min-w-0 flex-1 overflow-hidden rounded-xl border border-line bg-canvas/40 p-3">
        {Preview ? <Preview mode="mini" /> : null}
      </div>
      <Link href={`/craft/${study.slug}`} className="mt-4 text-sm text-cobalt">
        Try this example
      </Link>
    </article>
  );
}

export function CraftGrid({ studies }: { studies: CraftStudy[] }) {
  if (studies.length === 0) {
    return <p className="mt-8 text-sm text-muted">Nothing in this set yet.</p>;
  }

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {studies.map((study) => (
        <CraftCard key={study.slug} study={study} />
      ))}
    </div>
  );
}
