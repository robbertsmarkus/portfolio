"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/config";
import { cx } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  const path = usePathname();
  const craft = path.startsWith("/craft");
  const work = path.startsWith("/work");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-3 focus:py-2 focus:text-canvas"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-5">
        <Link href="/" className="font-medium tracking-tight text-ink">
          <span className="sm:hidden">MR</span>
          <span className="hidden sm:inline">Markus Robberts</span>
        </Link>
        <nav className="ml-auto flex items-center gap-0.5 sm:gap-1" aria-label="Primary">
          <Link
            href="/craft"
            className={cx("nav-link text-sm", craft && "is-active")}
            aria-current={craft ? "page" : undefined}
          >
            Craft
          </Link>
          <Link
            href="/work"
            className={cx("nav-link text-sm", work && "is-active")}
            aria-current={work ? "page" : undefined}
          >
            Work
          </Link>
          <ThemeToggle />
          <a
            className="btn btn-solid btn-sm ml-1"
            href={siteConfig.bookingUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            Book
          </a>
        </nav>
      </div>
    </header>
  );
}
