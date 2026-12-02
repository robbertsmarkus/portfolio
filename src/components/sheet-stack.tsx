"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { heroPlacement } from "@/lib/sheets";

export function SheetStack({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const hero = root.querySelector<HTMLElement>(".hero-layer");
    if (!hero) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const layout = () => {
      const placement = heroPlacement(motion.matches);
      hero.style.zIndex = "0";
      hero.style.position = placement.position;
      hero.style.top = placement.top;
    };

    layout();
    motion.addEventListener("change", layout);
    return () => motion.removeEventListener("change", layout);
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
