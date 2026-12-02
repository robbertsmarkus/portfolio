import Link from "next/link";
import { signalDesk, workStudies } from "@/lib/work";

export function WorkGrid() {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {workStudies.map((study) => (
        <article key={study.slug} className="glass-card flex h-full flex-col p-5">
          <p className="section-kicker">{study.year}</p>
          <h3 className="mt-3 text-xl font-medium tracking-tight text-ink">
            <Link href={`/work/${study.slug}`} className="hover:text-cobalt">
              {study.title}
            </Link>
          </h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{study.summary}</p>
          <dl className="mt-5 border-t border-line pt-4">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{study.metric.label}</dt>
            <dd className="mt-1 text-sm text-emerald">{study.metric.value}</dd>
          </dl>
          <Link href={`/work/${study.slug}`} className="mt-4 text-sm text-cobalt">
            Read the writeup
          </Link>
        </article>
      ))}
      <article className="flex h-full flex-col rounded-3xl border border-dashed border-line p-5 md:col-span-3">
        <p className="pill pill-amber w-fit">In progress</p>
        <h3 className="mt-4 text-xl font-medium tracking-tight text-ink">{signalDesk.title}</h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{signalDesk.summary}</p>
      </article>
    </div>
  );
}
