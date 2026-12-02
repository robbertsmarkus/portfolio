import Link from "next/link";
import { adjacentCraft } from "@/lib/craft";

export function StudyNav({ slug }: { slug: string }) {
  const { previous, next } = adjacentCraft(slug);

  return (
    <nav aria-label="More studies" className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
      {previous ? (
        <Link href={`/craft/${previous.slug}`} className="min-w-0 rounded-2xl border border-line px-4 py-3 hover:border-cobalt">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Previous</span>
          <span className="mt-1 block text-sm text-ink">{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/craft/${next.slug}`}
          className="min-w-0 rounded-2xl border border-line px-4 py-3 hover:border-cobalt sm:text-right"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Next</span>
          <span className="mt-1 block text-sm text-ink">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
