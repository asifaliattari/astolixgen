import type { Metadata } from "next";
import Link from "next/link";
import { DAILY_TOOLS } from "@/lib/daily-tools";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Daily Tools: Images, PDF, Passwords & More",
  description: "Free everyday tools: resize and compress images, edit PDFs, write equations, make strong passwords, convert units and count words. No sign-up.",
  openGraph: { images: OG_IMAGES,
    title: "Free Daily Tools | AstolixGen",
    description: "Small, useful, free tools for everyday tasks — image resize, image compression, passwords, unit conversion, age and word counting, plus a magnifier.",
    url: "https://astolixgen.com/daily-tools",
  },
  alternates: { canonical: "https://astolixgen.com/daily-tools" },
};

export default function DailyToolsHub() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="bg-glow absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-20 sm:px-6 sm:pt-24">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">AstolixGen Daily Tools</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Small tools for <span className="text-gradient">everyday jobs</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
            Resize a photo, shrink it for WhatsApp, make a strong password, convert feet to metres,
            check an age, count words, magnify photos or text, track food, water and exercise — free,
            no sign-up, and nothing ever leaves your browser.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DAILY_TOOLS.map((t) => (
            <Link key={t.slug} href={`/daily-tools/${t.slug}`} className="card-border group rounded-2xl p-5 transition hover:border-accent/50">
              <p className="text-3xl">{t.emoji}</p>
              <h2 className="mt-3 font-display text-lg font-semibold text-white group-hover:text-accent">{t.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{t.desc}</p>
              <p className="mt-3 text-sm font-semibold text-accent">Open tool →</p>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-sm text-slate-500">
          Looking for career tools instead? <Link href="/tools" className="text-accent hover:underline">Resume Builder, ATS Checker and Cover Letters →</Link>
        </p>
      </section>
    </>
  );
}
