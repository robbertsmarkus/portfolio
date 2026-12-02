import { craftStudies } from "@/lib/craft";
import { CraftGrid } from "@/components/craft-card";
import { HomeHero } from "@/components/home-hero";
import { SessionCta } from "@/components/session-cta";
import { Thesis } from "@/components/thesis";
import { SectionIntro } from "@/components/ui";
import { WorkGrid } from "@/components/work-grid";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Thesis />
      <section id="craft" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-8 sm:py-12">
        <SectionIntro
          kicker="Laboratory"
          title="Dated craft, above the writeups"
          body="Four studies you can drive in the browser. Formal case studies sit underneath. Everything here is a fixture."
        />
        <CraftGrid studies={craftStudies} />
      </section>
      <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:py-24">
        <SectionIntro
          kicker="Selected systems"
          title="The stacks behind the lab"
          body="Longer notes on the multi-agent surface, the on-device classifier, and the platform pattern. SignalDesk is still in progress."
        />
        <WorkGrid />
      </section>
      <SessionCta />
    </>
  );
}
