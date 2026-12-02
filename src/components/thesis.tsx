import { ArchitectureCard } from "@/components/architecture-card";
import { Reveal } from "@/components/reveal";
import { DigestGate } from "@/components/studies/approval-queue";
import { EvalComparator } from "@/components/studies/eval-comparator";
import { SectionIntro } from "@/components/ui";

const claims = [
  {
    index: "01",
    title: "Safe financial and brand guardrails before AI acts",
    body: "Refunds, price changes, and customer notices stop when the amount or the trust risk is too high. A person signs, and the decision is kept.",
    artifact: <DigestGate />,
  },
  {
    index: "02",
    title: "Cut AI operating cost without losing accuracy",
    body: "Compare a careful model with a faster, cheaper one. Routine work can move down a tier. The cases that protect the business stay put.",
    artifact: <EvalComparator mode="mini" />,
  },
  {
    index: "03",
    title: "Lightweight tools teams actually adopt",
    body: "Private by default, quick to trust, and small enough to run beside the work. The heavy parts stay in one production core.",
    artifact: <ArchitectureCard />,
  },
];

export function Thesis() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-16 sm:pt-24" aria-labelledby="thesis-title">
      <SectionIntro
        id="thesis-title"
        kicker="Thesis"
        title="Three outcomes you can try"
        body="Each claim sits next to a working control. The company is fictional. Nothing here spends money or calls a model."
      />
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {claims.map((claim, index) => (
          <Reveal key={claim.index} delay={index * 0.05}>
            <article className={`glass-card wash ${["wash-amber", "wash-teal", "wash-plum"][index]} flex h-full flex-col p-5`}>
              <p className="font-mono text-[11px] tracking-[0.16em] text-cobalt">{claim.index}</p>
              <h3 className="relative mt-3 font-serif text-xl font-light tracking-[-0.02em] text-ink">{claim.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{claim.body}</p>
              <div className="mt-5 min-w-0 flex-1 rounded-2xl border border-line bg-canvas/35 p-3">{claim.artifact}</div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
