import { ArchitectureCard } from "@/components/architecture-card";
import { Reveal } from "@/components/reveal";
import { DigestGate } from "@/components/studies/approval-queue";
import { EvalComparator } from "@/components/studies/eval-comparator";
import { SectionIntro } from "@/components/ui";

const claims = [
  {
    index: "01",
    title: "Control over blind autonomy",
    body: "Every write stops at a gate sized to its blast radius. Agents propose. A person approves.",
    artifact: <DigestGate />,
  },
  {
    index: "02",
    title: "Measured reliability, not vibes",
    body: "A golden set, a judge, and a latency budget decide what ships. Model choice is a measured trade.",
    artifact: <EvalComparator mode="mini" />,
  },
  {
    index: "03",
    title: "Native speed and production infrastructure",
    body: "Capture stays on device. Durable state, MCP tools, and review live in a small serverless core.",
    artifact: <ArchitectureCard />,
  },
];

export function Thesis() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:py-28" aria-labelledby="thesis-title">
      <SectionIntro
        id="thesis-title"
        kicker="Thesis"
        title="Why the systems are shaped this way"
        body="Three claims. Each one sits next to a control you can operate. The fixtures are synthetic, and none of them call a model."
      />
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {claims.map((claim, index) => (
          <Reveal key={claim.index} delay={index * 0.05}>
            <article className="glass-card flex h-full flex-col p-5">
              <p className="font-mono text-[11px] tracking-[0.16em] text-cobalt">{claim.index}</p>
              <h3 className="mt-3 text-lg font-medium tracking-tight text-ink">{claim.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{claim.body}</p>
              <div className="mt-5 min-w-0 flex-1 rounded-2xl border border-line bg-canvas/35 p-3">{claim.artifact}</div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
