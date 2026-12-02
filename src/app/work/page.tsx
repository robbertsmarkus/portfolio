import type { Metadata } from "next";
import { WorkGrid } from "@/components/work-grid";
import { SectionIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies on coordinated operations, on-device time tracking, and a product shell teams can adopt.",
};

export default function WorkIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-14 pt-24 sm:pb-20 sm:pt-28">
      <SectionIntro
        kicker="Selected systems"
        title="Work"
        body="Three systems. The commercial problem comes first. The same ideas can be tried in the examples."
      />
      <WorkGrid />
    </div>
  );
}
