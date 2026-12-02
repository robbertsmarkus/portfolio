import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { HowItWorks } from "@/components/how-it-works";
import { StudyNav } from "@/components/study-nav";
import { AgentMapSurface } from "@/components/studies/agent-map-surface";
import { ApprovalQueue } from "@/components/studies/approval-queue";
import { EvalComparator } from "@/components/studies/eval-comparator";
import { TimeTrackerClassifier } from "@/components/studies/timetracker-classifier";
import { craftStudies, getCraft } from "@/lib/craft";

const sandboxes: Record<string, ComponentType<{ mode?: "mini" | "full" }>> = {
  "agent-map-surface": AgentMapSurface,
  "eval-comparator": EvalComparator,
  "approval-queue": ApprovalQueue,
  "timetracker-classifier": TimeTrackerClassifier,
};

export function generateStaticParams() {
  return craftStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCraft(slug);
  if (!study) return { title: "Craft" };
  return { title: study.title, description: study.summary };
}

export default async function CraftStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCraft(slug);
  if (!study) notFound();
  const Sandbox = sandboxes[study.slug];
  if (!Sandbox) notFound();

  return (
    <article className="mx-auto min-w-0 max-w-6xl overflow-x-clip px-5 pb-14 pt-24 sm:pb-20 sm:pt-28">
      <Link href="/craft" className="text-sm text-cobalt">
        All examples
      </Link>
      <p className="section-kicker mt-6">
        {study.date} · {study.outcome}
      </p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl font-light tracking-[-0.03em] text-ink sm:text-5xl">{study.title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{study.summary}</p>
      <p className="section-kicker mt-8">Try it</p>
      <div
        className={`glass-card wash mt-3 min-w-0 p-4 sm:p-6 ${
          {
            "approval-queue": "wash-amber",
            "eval-comparator": "wash-teal",
            "agent-map-surface": "wash-slate",
            "timetracker-classifier": "wash-plum",
          }[study.slug] ?? ""
        }`}
      >
        <Sandbox mode="full" />
      </div>
      <HowItWorks notes={study.notes} />
      <StudyNav slug={study.slug} />
    </article>
  );
}
