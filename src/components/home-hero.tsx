import { siteConfig } from "@/lib/config";
import { LiquidGlass } from "@/components/liquid-glass";

const dials = [
  { label: "Sign-off", value: "Held", arc: "108 176", tone: "dial-amber" },
  { label: "Cost", value: "Down", arc: "132 176", tone: "dial-teal" },
  { label: "Screens", value: "Local", arc: "150 176", tone: "dial-plum" },
];

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <LiquidGlass />
      <div className="hero-atmosphere pointer-events-none absolute inset-0" />
      <div className="hero-scrim pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto grid max-w-6xl items-end gap-10 px-5 pb-16 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_auto]">
        <div>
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
        <div className="flex flex-wrap gap-3 sm:gap-5 lg:pb-2" aria-label="Signals">
          {dials.map((dial) => (
            <div key={dial.label} className="flex flex-col items-center gap-2">
              <div className={`dial ${dial.tone}`}>
                <svg viewBox="0 0 72 72" aria-hidden="true">
                  <circle className="dial-track" cx="36" cy="36" r="28" />
                  <circle className="dial-arc" cx="36" cy="36" r="28" strokeDasharray={dial.arc} />
                </svg>
                <span className="font-sans text-sm tabular-nums text-ink">{dial.value}</span>
              </div>
              <span className="text-xs text-muted">{dial.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
