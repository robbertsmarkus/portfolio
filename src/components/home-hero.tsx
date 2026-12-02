import { siteConfig } from "@/lib/config";
import { LiquidGlass } from "@/components/liquid-glass";

export function HomeHero() {
  return (
    <section data-sheet className="hero-layer">
      <div data-sheet-face className="relative isolate overflow-hidden pb-24 pt-14 sm:pb-32 sm:pt-20">
        <LiquidGlass />
        <div className="hero-atmosphere pointer-events-none absolute inset-0" />
        <div className="hero-scrim pointer-events-none absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-6xl px-5">
          <p className="section-kicker text-cobalt">Portfolio</p>
          <h1 className="mt-4 font-serif text-[3.15rem] font-light leading-[0.92] tracking-[-0.03em] text-ink sm:text-7xl lg:text-8xl">
            Markus
            <br />
            Robberts
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">{siteConfig.positioning}</p>
          <p className="mt-6 inline-flex w-fit max-w-full items-start gap-2 rounded-full border border-line bg-card/70 px-3 py-1.5 text-xs leading-snug text-muted backdrop-blur-md sm:text-sm">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" aria-hidden="true" />
            <span>{siteConfig.availability}</span>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-solid" href="#craft">
              See the examples
            </a>
            <a className="btn btn-ghost" href={siteConfig.bookingUrl} target="_blank" rel="noreferrer noopener">
              Book a Working Session
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
