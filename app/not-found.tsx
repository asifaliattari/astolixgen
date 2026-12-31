import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
      <p className="font-display text-6xl font-bold text-white">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-white">
        This page is not here
      </h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-400">
        The link may be old, or the page may have moved. These are good places to continue from:
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent"
        >
          Home
        </Link>
        <Link
          href="/learn"
          className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent"
        >
          Learning library
        </Link>
        <Link
          href="/tools"
          className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent"
        >
          Career tools
        </Link>
      </div>
    </section>
  );
}
