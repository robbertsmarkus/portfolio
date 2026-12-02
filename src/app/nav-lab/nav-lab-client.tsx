"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CapsuleNav, DockNav, EditorialNav, HeroSample, OrbNav } from "@/components/nav-concepts";

const studies = [
  {
    id: "capsule",
    label: "A. Capsule",
    pitch: "One frosted capsule. A highlight slides across equal segments, and the capsule lifts as you scroll.",
    render: (lifted: boolean) => <CapsuleNav lifted={lifted} />,
  },
  {
    id: "index",
    label: "B. Editorial index",
    pitch: "A magazine masthead. Numbered serif items, hairline rules, and a tick for the current page.",
    render: (lifted: boolean) => <EditorialNav compact={lifted} />,
  },
  {
    id: "dock",
    label: "C. Dock",
    pitch: "A glass dock at the thumb line. Items lift on hover, and booking is the only strong colour.",
    render: () => <DockNav />,
  },
  {
    id: "orb",
    label: "D. Orb",
    pitch: "A single orb. It opens large serif links, each with its own colour. Command K opens it too.",
    render: () => <OrbNav />,
  },
] as const;

export function NavLabClient() {
  return (
    <div className="bg-canvas pb-24">
      <div className="mx-auto max-w-6xl px-5 pb-4 pt-16">
        <p className="section-kicker">Studies</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-light tracking-[-0.03em] text-ink sm:text-5xl">
          Navigation lab
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Four working systems for Craft, Work, theme, and booking. None of these replaces the live header. Scroll
          inside a frame to see how that concept reacts.
        </p>
      </div>
      {studies.map((study) => (
        <Demo key={study.id} id={study.id} label={study.label} pitch={study.pitch}>
          {study.render}
        </Demo>
      ))}
    </div>
  );
}

function Demo({
  id,
  label,
  pitch,
  children,
}: {
  id: string;
  label: string;
  pitch: string;
  children: (lifted: boolean) => ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const top = stageRef.current?.getBoundingClientRect().top ?? 0;
      setLifted(top < 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section aria-labelledby={id} className="mx-auto max-w-6xl px-5 py-8">
      <h2 id={id} className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
        {label}
      </h2>
      <p className="mt-2 max-w-2xl font-serif text-2xl font-light text-ink">{pitch}</p>
      <div ref={stageRef} data-demo={id} className="relative mt-5 h-[128vh] overflow-hidden rounded-[32px] border border-line">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-hidden">
          <HeroSample />
          {children(lifted)}
        </div>
      </div>
    </section>
  );
}
