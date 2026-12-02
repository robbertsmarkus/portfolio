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
      <div className="home-flow">
        <section id="overview" className="band band-overview py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5">
            <HomeOverview />
          </div>
        </section>
        <section id="why-ai" className="band band-impact py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-5">
            <HomeImpact />
          </div>
        </section>
        <section id="work" className="band band-work scroll-mt-24 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5">
            <HomeWork />
          </div>
        </section>
        <div className="band band-close pb-16 pt-8 sm:pb-24 sm:pt-10">
          <SessionCta />
        </div>
      </div>
    </SheetStack>
  );
}
