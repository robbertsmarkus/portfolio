"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/config";
import { toggleTheme, useTheme } from "@/components/theme-toggle";
import { cx } from "@/lib/utils";

function useRoute() {
  const path = usePathname();
  return {
    craft: path.startsWith("/craft"),
    work: path.startsWith("/work"),
  };
}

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

function GridIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="2.5" y="2.5" width="5" height="5" rx="1" />
      <rect x="10.5" y="2.5" width="5" height="5" rx="1" />
      <rect x="2.5" y="10.5" width="5" height="5" rx="1" />
      <rect x="10.5" y="10.5" width="5" height="5" rx="1" />
    </svg>
  );
}

function PagesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M4 2.5h7l3 3V15.5H4z" />
      <path d="M11 2.5V6h3.5" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="2.5" y="3.5" width="13" height="11" rx="2" />
      <path d="M6 2.5v3M12 2.5v3M2.5 8h13" />
    </svg>
  );
}

function ThemeButton({
  className,
  children,
  onMouseEnter,
  onFocus,
}: {
  className?: string;
  children: ReactNode;
  onMouseEnter?: () => void;
  onFocus?: () => void;
}) {
  const theme = useTheme();
  return (
    <button
      type="button"
      className={className}
      aria-pressed={theme === "dark"}
      aria-label={theme === "dark" ? "Switch to light" : "Switch to dark"}
      onClick={() => toggleTheme()}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
    >
      {children}
    </button>
  );
}

export function HeroSample() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="liquid-fallback absolute inset-0" />
      <div className="hero-atmosphere absolute inset-0" />
      <div className="hero-scrim absolute inset-0" />
      <div className="relative z-10 px-6 pt-24 sm:px-12 sm:pt-28">
        <p className="section-kicker text-cobalt">Portfolio</p>
        <p className="mt-3 max-w-xl font-serif text-5xl font-light leading-[0.95] tracking-[-0.03em] text-ink sm:text-7xl">
          Markus
          <br />
          Robberts
        </p>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">{siteConfig.positioning}</p>
      </div>
    </div>
  );
}

export function CapsuleNav({ lifted }: { lifted: boolean }) {
  const { craft, work } = useRoute();
  const theme = useTheme();
  const resting = craft ? 0 : work ? 1 : 0;
  const [hot, setHot] = useState(resting);
  useEffect(() => setHot(resting), [resting]);

  const item = "relative z-10 flex h-11 items-center justify-center rounded-full px-2 text-sm text-ink";

  return (
    <nav
      aria-label="Capsule"
      onMouseLeave={() => setHot(resting)}
      className={cx(
        "absolute left-1/2 z-20 w-[min(34rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-full border border-line bg-card/75 p-1 backdrop-blur-xl",
        lifted ? "top-7 shadow-[0_18px_40px_rgba(0,0,0,0.14)]" : "top-4",
      )}
    >
      <div className="relative grid grid-cols-4">
        <span
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute inset-y-0 left-0 w-1/4 rounded-full transition-transform duration-200",
            hot === 3 ? "bg-emerald/30" : "bg-ink/10",
          )}
          style={{ transform: `translateX(${hot * 100}%)` }}
        />
        <Link
          href="/craft"
          aria-current={craft ? "page" : undefined}
          className={item}
          onMouseEnter={() => setHot(0)}
          onFocus={() => setHot(0)}
        >
          Craft
        </Link>
        <Link
          href="/work"
          aria-current={work ? "page" : undefined}
          className={item}
          onMouseEnter={() => setHot(1)}
          onFocus={() => setHot(1)}
        >
          Work
        </Link>
        <ThemeButton className={item} onMouseEnter={() => setHot(2)} onFocus={() => setHot(2)}>
          <span className="sr-only">{theme === "dark" ? "Light" : "Dark"}</span>
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </ThemeButton>
        <a
          href={siteConfig.bookingUrl}
          target="_blank"
          rel="noreferrer noopener"
          className={cx(item, "font-medium")}
          onMouseEnter={() => setHot(3)}
          onFocus={() => setHot(3)}
        >
          Book
        </a>
      </div>
    </nav>
  );
}

export function EditorialNav({ compact }: { compact: boolean }) {
  const { craft, work } = useRoute();
  const theme = useTheme();
  const items = [
    { n: "01", label: "Craft", current: craft, href: "/craft" },
    { n: "02", label: "Work", current: work, href: "/work" },
  ];

  return (
    <nav
      aria-label="Index"
      className={cx(
        "absolute inset-x-0 top-0 z-20 border-b border-line bg-card/80 backdrop-blur-xl",
        compact ? "py-2" : "py-4",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4 sm:px-6">
        <p className={cx("font-serif font-light text-ink", compact ? "text-lg" : "text-2xl")}>Markus Robberts</p>
        <div className="flex items-end gap-4 sm:gap-7">
          {items.map((item) => (
            <Link key={item.n} href={item.href} aria-current={item.current ? "page" : undefined} className="group block text-ink">
              <span className="block font-mono text-[10px] tracking-[0.16em] text-faint">{item.n}</span>
              <span className={cx("block font-serif italic", compact ? "text-base" : "text-xl")}>{item.label}</span>
              <span className={cx("mt-1 block h-px w-full", item.current ? "bg-ink" : "bg-line group-hover:bg-ink")} />
            </Link>
          ))}
          <ThemeButton className="group block text-left text-ink">
            <span className="block font-mono text-[10px] tracking-[0.16em] text-faint">03</span>
            <span className={cx("block font-serif italic", compact ? "text-base" : "text-xl")}>
              {theme === "dark" ? "Light" : "Dark"}
            </span>
            <span className="mt-1 block h-px w-full bg-line group-hover:bg-ink" />
          </ThemeButton>
          <a href={siteConfig.bookingUrl} target="_blank" rel="noreferrer noopener" className="group block text-ink">
            <span className="block font-mono text-[10px] tracking-[0.16em] text-faint">04</span>
            <span className={cx("block font-serif italic", compact ? "text-base" : "text-xl")}>Book</span>
            <span className="mt-1 block h-px w-full bg-emerald group-hover:bg-ink" />
          </a>
        </div>
      </div>
    </nav>
  );
}

export function DockNav() {
  const { craft, work } = useRoute();
  const theme = useTheme();
  const item = "dock-item flex min-h-14 min-w-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] text-ink";

  return (
    <nav
      aria-label="Dock"
      className="absolute inset-x-3 bottom-3 z-20 flex items-end justify-between gap-1 rounded-[28px] border border-line bg-card/75 px-2 py-2 backdrop-blur-xl sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-auto sm:-translate-x-1/2 sm:justify-start"
    >
      <Link href="/craft" aria-current={craft ? "page" : undefined} className={item}>
        <GridIcon />
        Craft
      </Link>
      <Link href="/work" aria-current={work ? "page" : undefined} className={item}>
        <PagesIcon />
        Work
      </Link>
      <ThemeButton className={item}>
        {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        {theme === "dark" ? "Light" : "Dark"}
      </ThemeButton>
      <a
        href={siteConfig.bookingUrl}
        target="_blank"
        rel="noreferrer noopener"
        className={cx(item, "bg-ink text-canvas")}
      >
        <BookIcon />
        Book
      </a>
    </nav>
  );
}

export function OrbNav() {
  const { craft, work } = useRoute();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const root = rootRef.current;
      if (!root) return;
      const box = root.getBoundingClientRect();
      const visible = box.top < window.innerHeight * 0.85 && box.bottom > 80;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && visible) {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const link = "wash relative block overflow-hidden rounded-2xl px-4 py-3 text-ink";

  return (
    <div ref={rootRef}>
      <button
        type="button"
        className="absolute right-5 top-5 z-30 grid h-12 w-12 place-items-center rounded-full border border-line bg-card/80 font-serif text-lg text-ink backdrop-blur-xl"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        M
      </button>
      {open ? (
        <div
          id={panelId}
          className="absolute right-4 top-20 z-30 w-[min(22rem,calc(100%-2rem))] rounded-3xl border border-line bg-card/90 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl"
        >
          <p className="px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">Cmd K</p>
          <div className="mt-3 space-y-2">
            <Link href="/craft" aria-current={craft ? "page" : undefined} className={cx(link, "wash-slate")}>
              <span className="relative block font-serif text-3xl font-light">Craft</span>
            </Link>
            <Link href="/work" aria-current={work ? "page" : undefined} className={cx(link, "wash-teal")}>
              <span className="relative block font-serif text-3xl font-light">Work</span>
            </Link>
            <ThemeButton className={cx(link, "wash-plum w-full text-left")}>
              <span className="relative block font-serif text-3xl font-light">{theme === "dark" ? "Light" : "Dark"}</span>
            </ThemeButton>
            <a href={siteConfig.bookingUrl} target="_blank" rel="noreferrer noopener" className={cx(link, "wash-amber")}>
              <span className="relative block font-serif text-3xl font-light">Book</span>
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
