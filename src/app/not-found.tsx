import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-28">
      <p className="section-kicker">404</p>
      <h1 className="mt-3 font-serif text-4xl font-light tracking-tight text-ink">This page is not in the set.</h1>
      <p className="mt-3 max-w-md text-muted">The lab and the case studies are linked from the home page.</p>
      <Link href="/" className="btn btn-solid mt-6">
        Back home
      </Link>
    </div>
  );
}
