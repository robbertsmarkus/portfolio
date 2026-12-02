import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SessionCta } from "@/components/session-cta";
import { getWork, workStudies } from "@/lib/work";

export function generateStaticParams() {
  return workStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getWork(slug);
  if (!study) return { title: "Work" };
  return { title: study.title, description: study.summary };
}

export default async function WorkStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getWork(slug);
  if (!study) notFound();

  return (
    <>
      <article className="mx-auto max-w-6xl px-5 pb-14 pt-24 sm:pb-20 sm:pt-28">
        <Link href="/work" className="text-sm text-cobalt">
          All work
        </Link>
        <p className="section-kicker mt-6">
          {study.year} · {study.eyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-light tracking-[-0.03em] text-ink sm:text-5xl">{study.title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{study.summary}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {study.stack.map((item) => (
            <li key={item} className="chip">
              {item}
            </li>
          ))}
        </ul>
        <dl className="mt-6 inline-flex min-w-64 flex-col rounded-2xl border border-line bg-glass px-4 py-3">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{study.metric.label}</dt>
          <dd className="mt-1 text-sm text-emerald">{study.metric.value}</dd>
        </dl>
        {study.relatedCraft ? (
          <div className="mt-6">
            <Link className="btn btn-ghost" href={study.relatedCraft.href}>
              {study.relatedCraft.label}
            </Link>
          </div>
        ) : null}
        <div className="mt-12 space-y-12">
          {study.sections.map((section) => (
            <section
              key={section.heading}
              className={
                section.aside
                  ? "grid gap-6 border-t border-line pt-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(220px,0.8fr)]"
                  : "border-t border-line pt-8"
              }
            >
              <div className="min-w-0">
                <h2 className="text-xl font-medium tracking-tight text-ink">{section.heading}</h2>
                <div className="mt-3 max-w-3xl space-y-3 text-sm leading-relaxed text-muted sm:text-base">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-4 max-w-3xl space-y-2 text-sm leading-relaxed text-ink">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {section.aside ? (
                <dl className="glass-card h-fit p-5">
                  {section.aside.map((row) => (
                    <div key={row.label} className="border-b border-line py-3 first:pt-0 last:border-b-0 last:pb-0">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{row.label}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-ink">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </section>
          ))}
        </div>
      </article>
      <SessionCta />
    </>
  );
}
