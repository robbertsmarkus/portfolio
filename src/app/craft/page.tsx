import type { Metadata } from "next";
import { CraftBrowser } from "@/components/craft-browser";

export const metadata: Metadata = {
  title: "Craft",
  description: "Dated interactive studies: agent control, evals, approval queues, and on-device classification.",
};

export default function CraftPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <p className="section-kicker">Laboratory</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-[-0.03em] text-ink sm:text-5xl">Craft</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
        A dated laboratory. Filter by the kind of work, then open a study. Every preview runs on synthetic data in
        the browser.
      </p>
      <CraftBrowser />
    </div>
  );
}
