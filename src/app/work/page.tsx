import type { Metadata } from "next";
import { WorkGrid } from "@/components/work-grid";
import { SectionIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies on multi-agent control, on-device classification, and the personal platform.",
};

export default function WorkIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <SectionIntro
        kicker="Selected systems"
        title="Work"
        body="Three writeups. The lab next door is where the same ideas can be clicked."
      />
      <WorkGrid />
    </div>
  );
}
