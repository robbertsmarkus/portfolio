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
      <div className="sheet">
        <Thesis />
        <section id="craft" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-8 sm:py-12">
          <SectionIntro
            kicker="In practice"
            title="Four decisions you can try"
            body="Each example is a business outcome first. The engineering proof sits one layer down. Northline Supply Co. is a stand-in company, and every preview runs in the browser."
          />
          <CraftGrid studies={craftStudies} />
        </section>
        <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:py-24">
          <SectionIntro
            kicker="Selected systems"
            title="The operations behind the examples"
            body="Longer notes on coordinated work, on-device time tracking, and a product shell teams can adopt. SignalDesk is still in progress."
          />
          <WorkGrid />
        </section>
        <SessionCta />
      </div>
    </>
  );
}
