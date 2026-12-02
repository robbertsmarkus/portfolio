import { siteConfig } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-medium text-ink">{siteConfig.name}</p>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
            {siteConfig.role} · {siteConfig.location}
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Footer">
          <a className="text-ink underline decoration-line underline-offset-4" href={siteConfig.bookingUrl} target="_blank" rel="noreferrer noopener">
            Book a working session
          </a>
          <a className="text-muted hover:text-ink" href={siteConfig.github} target="_blank" rel="noreferrer noopener">
            GitHub
          </a>
          <a className="text-muted hover:text-ink" href={siteConfig.linkedin} target="_blank" rel="noreferrer noopener">
            LinkedIn
          </a>
        </nav>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-8">
        <p className="font-mono text-[11px] text-faint">© 2026 {siteConfig.name}</p>
      </div>
    </footer>
  );
}
