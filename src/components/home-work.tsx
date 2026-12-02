import Link from "next/link";
import { homeFlagships, homeSignal } from "@/lib/home";

export function HomeWork() {
  return (
    <div>
      <p className="section-kicker">Selected work</p>
      <h2 className="mt-3 max-w-3xl font-serif text-3xl font-light tracking-[-0.03em] text-ink sm:text-5xl">
        Examples of work
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
        Real operating problems, what was built, and the impact. Writeups and live browser demos are one click away.
      </p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {homeFlagships.map((item) => (
          <article key={item.href} className={`glass-card wash ${item.wash} flex h-full flex-col p-5`}>
            <h3 className="relative font-serif text-2xl font-light tracking-[-0.02em] text-ink">{item.title}</h3>
            <dl className="relative mt-4 space-y-3 text-sm leading-relaxed">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Problem</dt>
                <dd className="mt-1 text-muted">{item.problem}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">What was built</dt>
                <dd className="mt-1 text-muted">{item.built}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Business impact</dt>
                <dd className="mt-1 text-muted">{item.impact}</dd>
              </div>
            </dl>
            <Link href={item.href} className="relative mt-5 text-sm text-cobalt">
              {item.link}
            </Link>
          </article>
        ))}
      </div>
      <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-xl text-sm leading-relaxed text-muted">
          <span className="text-ink">In progress: {homeSignal.title}.</span> {homeSignal.body}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/craft" className="text-cobalt">
            Explore all interactive demos
          </Link>
          <Link href="/work" className="text-cobalt">
            Read all case studies
          </Link>
        </div>
      </div>
    </div>
  );
}
