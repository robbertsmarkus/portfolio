import type { CraftNote } from "@/lib/craft";

export function HowItWorks({ notes }: { notes: CraftNote[] }) {
  return (
    <div className="mt-12 min-w-0">
      <h2 className="text-xl font-medium tracking-tight text-ink">Under the hood</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Architecture, tradeoffs, and the ways it fails. This is the proof for a technical reader.
      </p>
      <div className="mt-4 border-y border-line">
        {notes.map((note) => (
          <details key={note.title} className="group border-b border-line last:border-b-0">
            <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-left">
              <span className="text-base text-ink">{note.title}</span>
              <span className="font-mono text-sm text-faint transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="max-w-3xl min-w-0 space-y-3 pb-5 text-sm leading-relaxed text-muted">
              {note.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {note.code ? (
                <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-canvas/60 p-3 font-mono text-[11px] leading-relaxed text-ink">
                  {note.code}
                </pre>
              ) : null}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
