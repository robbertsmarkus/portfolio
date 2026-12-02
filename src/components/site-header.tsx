"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/config";
import {
  activeCapsuleSegment,
  capsuleHighlightIndex,
  capsuleHomeHref,
  themeToggleLabel,
} from "@/lib/capsule";
import { toggleTheme, useTheme } from "@/components/theme-toggle";
import { cx } from "@/lib/utils";

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="9" cy="9" r="3" />
      <path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.4 3.4l1.4 1.4M13.2 13.2l1.4 1.4M14.6 3.4l-1.4 1.4M4.8 13.2l-1.4 1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M14 11.2A5.5 5.5 0 0 1 6.8 4 5.5 5.5 0 1 0 14 11.2Z" />
    </svg>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const theme = useTheme();
  const routeIndex = capsuleHighlightIndex(path);
  const active = activeCapsuleSegment(path);
  const [hot, setHot] = useState<number | null>(routeIndex);
  const [lifted, setLifted] = useState(false);

  useEffect(() => setHot(routeIndex), [routeIndex]);

  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const item = "relative z-10 flex h-10 items-center justify-center rounded-full px-2 text-sm text-ink";

  return (
    <header className="site-header">
      <a
        href="#content"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-3 focus:py-2 focus:text-canvas"
      >
        Skip to content
      </a>
      <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-5">
        <Link
          href={capsuleHomeHref}
          aria-label="Markus Robberts, home"
          aria-current={path === "/" ? "page" : undefined}
          className="wordmark-pill pointer-events-auto relative z-10 shrink-0 rounded-full border border-line bg-card/70 px-3 py-1.5 font-serif text-lg font-light tracking-tight text-ink"
        >
          <span className="sm:hidden">MR</span>
          <span className="hidden sm:inline">Markus Robberts</span>
        </Link>
        <div className="pointer-events-none relative z-10 ml-auto min-w-0 flex-1 lg:absolute lg:left-1/2 lg:ml-0 lg:w-[26rem] lg:max-w-[calc(100%-16rem)] lg:-translate-x-1/2">
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHot(routeIndex)}
          className={cx(
            "capsule-nav pointer-events-auto rounded-full border border-line bg-card/70 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.05)] transition-[transform,box-shadow] duration-200",
            lifted && "shadow-[0_18px_40px_rgba(0,0,0,0.14)] lg:translate-y-1",
          )}
        >
          <div className="relative grid grid-cols-4">
            {hot !== null ? (
              <span
                aria-hidden="true"
                className={cx(
                  "pointer-events-none absolute inset-y-0 left-0 w-1/4 rounded-full transition-transform duration-200",
                  hot === 3 ? "bg-emerald/25" : "bg-ink/10",
                )}
                style={{ transform: `translateX(${hot * 100}%)` }}
              />
            ) : null}
            <Link
              href="/craft"
              aria-current={active === "craft" ? "page" : undefined}
              className={item}
              onMouseEnter={() => setHot(0)}
              onFocus={() => setHot(0)}
            >
              Craft
            </Link>
            <Link
              href="/work"
              aria-current={active === "work" ? "page" : undefined}
              className={item}
              onMouseEnter={() => setHot(1)}
              onFocus={() => setHot(1)}
            >
              Work
            </Link>
            <button
              type="button"
              className={item}
              aria-pressed={theme === "dark"}
              aria-label={themeToggleLabel(theme)}
              onClick={() => toggleTheme()}
              onMouseEnter={() => setHot(2)}
              onFocus={() => setHot(2)}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
            <a
              href={siteConfig.bookingUrl}
              target="_blank"
              rel="noreferrer noopener"
              className={cx(item, "font-medium text-emerald")}
              onMouseEnter={() => setHot(3)}
              onFocus={() => setHot(3)}
            >
              Book
            </a>
          </div>
        </nav>
        </div>
      </div>
    </header>
  );
}
