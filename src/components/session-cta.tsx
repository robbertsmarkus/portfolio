import { siteConfig } from "@/lib/config";

export function SessionCta() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-12 sm:pt-16" aria-labelledby="session-title">
      <div className="glass-card wash wash-slate px-6 py-10 sm:px-10">
        <p className="section-kicker">Working session</p>
        <h2 id="session-title" className="relative mt-3 max-w-2xl font-serif text-3xl font-light tracking-[-0.03em] text-ink sm:text-4xl">
          Have an operation that should move faster without getting sloppy?
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Bring the workflow. We will look at the risk, the cost, and what it takes to run it for real. Nashville, or remote.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-solid" href={siteConfig.bookingUrl} target="_blank" rel="noreferrer noopener">
            Book a Working Session
          </a>
          <a className="btn btn-ghost" href={siteConfig.github} target="_blank" rel="noreferrer noopener">
            GitHub
          </a>
          <a className="btn btn-ghost" href={siteConfig.linkedin} target="_blank" rel="noreferrer noopener">
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}
