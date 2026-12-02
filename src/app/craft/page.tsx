import type { Metadata } from "next";
import { CraftBrowser } from "@/components/craft-browser";

export const metadata: Metadata = {
  title: "Craft",
  description: "Four operating examples: safer actions, lower AI cost, clear ownership, and time tracking that stays on device.",
};

export default function CraftPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <p className="section-kicker">Examples</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl font-light tracking-[-0.03em] text-ink sm:text-5xl">Craft</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
        Four operating examples. Filter by the decision, then open one. Every preview uses a stand-in company and
        runs in the browser.
      </p>
      <CraftBrowser />
    </div>
  );
}
