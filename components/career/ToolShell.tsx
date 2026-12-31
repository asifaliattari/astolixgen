import Link from "next/link";
import type { ReactNode } from "react";

/** Shared page chrome for career tool pages: breadcrumb, title, lede, tool, related links. */
export default function ToolShell({
  title, lede, children, related,
}: {
  title: string;
  lede: string;
  children: ReactNode;
  related: { href: string; label: string }[];
}) {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="bg-glow absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6">
          <nav className="text-xs text-slate-500">
            <Link href="/" className="hover:text-accent">Home</Link> <span aria-hidden="true">/</span>{" "}
            <Link href="/tools" className="hover:text-accent">Career Tools</Link> <span aria-hidden="true">/</span>{" "}
            <span className="text-slate-300">{title}</span>
          </nav>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">{lede}</p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">{children}</section>
      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h2 className="font-display text-lg font-semibold text-white">Keep going</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {related.map((r) => (
              <Link key={r.href} href={r.href} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">
                {r.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
