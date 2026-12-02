"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { sheetPlacement, type SheetKind } from "@/lib/sheets";

export function SheetStack({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sheets = [...root.querySelectorAll<HTMLElement>("[data-sheet]")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const layout = () => {
      const reduced = motion.matches;
      sheets.forEach((sheet, index) => {
        const kind: SheetKind = sheet.classList.contains("hero-layer") ? "hero" : "content";
        const placement = sheetPlacement(kind, reduced);
        sheet.style.zIndex = kind === "hero" ? "0" : String(10 + index);
        sheet.style.position = placement.position;
        sheet.style.top = placement.top;
      });
    };

    layout();
    motion.addEventListener("change", layout);
    return () => motion.removeEventListener("change", layout);
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
