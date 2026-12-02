import type { CraftNote } from "@/lib/craft";

export function HowItWorks({ notes }: { notes: CraftNote[] }) {
  return (
    <div className="mt-12">
      <h2 className="text-xl font-medium tracking-tight text-ink">How it works</h2>
      <div className="mt-4 border-y border-line">
        {notes.map((note) => (
          <details key={note.title} className="group border-b border-line last:border-b-0">
            <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-left">
              <span className="text-base text-ink">{note.title}</span>
              <span className="font-mono text-sm text-faint transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="max-w-3xl space-y-3 pb-5 text-sm leading-relaxed text-muted">
              {note.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
