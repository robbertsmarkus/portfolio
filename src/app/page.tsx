import { HomeHero } from "@/components/home-hero";
import { HomeImpact } from "@/components/home-impact";
import { HomeOverview } from "@/components/home-overview";
import { HomeWork } from "@/components/home-work";
import { SessionCta } from "@/components/session-cta";
import { SheetStack } from "@/components/sheet-stack";

export default function HomePage() {
  return (
    <SheetStack>
      <HomeHero />
      <section id="overview" data-sheet className="sheet sheet-1">
        <div data-sheet-face className="mx-auto max-w-6xl px-5 pt-16 sm:pt-20">
          <HomeOverview />
        </div>
      </section>
      <section id="why-ai" data-sheet className="sheet sheet-2">
        <div data-sheet-face className="mx-auto max-w-6xl px-5 pt-16 sm:pt-20">
          <HomeImpact />
        </div>
      </section>
      <section id="work" data-sheet className="sheet sheet-3 scroll-mt-24">
        <div data-sheet-face className="mx-auto max-w-6xl px-5 pt-16 sm:pt-20">
          <HomeWork />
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
