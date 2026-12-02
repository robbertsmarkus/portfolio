"use client";

import { useEffect, useRef, type ReactNode } from "react";

const HEADER = 64;

export function SheetStack({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sheets = [...root.querySelectorAll<HTMLElement>("[data-sheet]")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const layout = () => {
      const viewport = window.innerHeight;
      const visible = Math.max(viewport - HEADER, 1);
      sheets.forEach((sheet, index) => {
        sheet.style.zIndex = String(10 + index);
        if (motion.matches) {
          sheet.style.position = "relative";
          sheet.style.top = "auto";
          return;
        }
        const height = sheet.offsetHeight;
        const stick = index === 0 ? 0 : HEADER;
        const top = height <= visible ? stick : viewport - height;
        sheet.style.position = "sticky";
        sheet.style.top = `${top}px`;
      });
    };

    const paint = () => {
      sheets.forEach((sheet, index) => {
        const face = sheet.querySelector<HTMLElement>("[data-sheet-face]");
        if (!face) return;
        if (motion.matches || index === sheets.length - 1) {
          face.style.transform = "";
          face.style.opacity = "";
          return;
        }
        const next = sheets[index + 1];
        if (!next) return;
        const nextTop = next.getBoundingClientRect().top;
        const cover = Math.min(1, Math.max(0, (window.innerHeight - nextTop) / window.innerHeight));
        face.style.transform = `scale(${1 - cover * 0.025})`;
        face.style.opacity = String(1 - cover * 0.14);
      });
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    };

    layout();
    paint();
    const observer = new ResizeObserver(() => {
      layout();
      paint();
    });
    sheets.forEach((sheet) => observer.observe(sheet));
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    const onMotion = () => {
      layout();
      paint();
    };
    motion.addEventListener("change", onMotion);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
