import { homeImpact } from "@/lib/home";

export function HomeImpact() {
  return (
    <div>
      <p className="section-kicker">Why AI</p>
      <h2 className="mt-3 max-w-3xl font-serif text-3xl font-light tracking-[-0.03em] text-ink sm:text-5xl">
        Practical AI is an operations advantage, not a tech demo
      </h2>
      <div className="mt-5 max-w-2xl space-y-3 text-base leading-relaxed text-muted sm:text-lg">
        <p>
          Most AI initiatives stall in one of two ways: reckless automation with no guardrails, or an impressive demo
          nobody uses twice.
        </p>
        <p>
          Combining commercial judgment with hands-on AI execution changes the math on speed, margin, and how much a
          team can carry.
        </p>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {homeImpact.map((item) => (
          <article key={item.title} className={`glass-card wash ${item.wash} p-5`}>
            <h3 className="relative font-serif text-2xl font-light tracking-[-0.02em] text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
