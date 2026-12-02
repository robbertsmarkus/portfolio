import { craftStudies } from "@/lib/craft";
import { CraftGrid } from "@/components/craft-card";
import { HomeHero } from "@/components/home-hero";
import { SessionCta } from "@/components/session-cta";
import { SheetStack } from "@/components/sheet-stack";
import { Thesis } from "@/components/thesis";
import { SectionIntro } from "@/components/ui";
import { WorkGrid } from "@/components/work-grid";

export default function HomePage() {
  return (
    <SheetStack>
      <HomeHero />
      <div data-sheet className="sheet sheet-1">
        <div data-sheet-face>
          <Thesis />
        </div>
      </div>
      <section id="craft" data-sheet className="sheet sheet-2 scroll-mt-24">
        <div data-sheet-face className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:pb-24 sm:pt-14">
          <SectionIntro
            kicker="In practice"
            title="Four decisions you can try"
            body="Each example is a business outcome first. The engineering proof sits one layer down. Northline Supply Co. is a stand-in company, and every preview runs in the browser."
          />
          <CraftGrid studies={craftStudies} />
        </div>
      </section>
      <section id="work" data-sheet className="sheet sheet-3 scroll-mt-24">
        <div data-sheet-face className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:pb-24 sm:pt-16">
          <SectionIntro
            kicker="Selected systems"
            title="The operations behind the examples"
            body="Longer notes on coordinated work, on-device time tracking, and a product shell teams can adopt. SignalDesk is still in progress."
          />
          <WorkGrid />
        </div>
      </section>
      <div data-sheet className="sheet sheet-4">
        <div data-sheet-face>
          <SessionCta />
        </div>
      </div>
    </SheetStack>
  );
}
