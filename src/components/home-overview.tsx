import { homeProof } from "@/lib/home";

export function HomeOverview() {
  return (
    <div>
      <p className="section-kicker">Overview</p>
      <h2 className="mt-3 max-w-3xl font-serif text-3xl font-light tracking-[-0.03em] text-ink sm:text-5xl">
        Commercial operator who builds the systems himself
      </h2>
      <div className="mt-5 max-w-2xl space-y-3 text-base leading-relaxed text-muted sm:text-lg">
        <p>
          Markus comes from the commercial side: growth, eCommerce, paid media, lifecycle, and the day-to-day of running
          a business, not an ivory tower.
        </p>
        <p>
          Most teams stall in the gap between business leaders who know what needs to happen and engineers who do not
          live in the commercial numbers.
        </p>
        <p>He sits with the stakeholders, finds the real bottleneck, and ships the working system himself.</p>
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {homeProof.map((item) => (
          <article key={item.index} className={`glass-card wash ${item.wash} flex h-full flex-col p-5`}>
            <p className="font-mono text-[11px] tracking-[0.16em] text-cobalt">{item.index}</p>
            <h3 className="relative mt-3 font-serif text-2xl font-light tracking-[-0.02em] text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
