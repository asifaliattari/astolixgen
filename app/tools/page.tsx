import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { TOOLS } from "@/lib/career-tools";
import { COUNTRIES, ROLE_PAGES } from "@/lib/career";

export const metadata: Metadata = {
  title: "Free AI Resume Builder & Career Tools — ATS Checker, Cover Letters",
  description:
    "Free career tools by AstolixGen: an ATS-friendly resume builder with country guides for Pakistan, the Gulf, Europe, the US, Canada, Australia and New Zealand, an ATS resume checker, cover letter and job application email generators, and 70 practical tools and guides. Private by design — files you upload are processed in your browser; only text you send via an optional AI button leaves your browser (to OpenAI via our server, not stored).",
  openGraph: {
    title: "Free AI Resume Builder & Career Tools | AstolixGen",
    description: "Build an ATS-friendly resume for 17 country guides, check it against real job descriptions, and generate cover letters and application emails — free, private, in your browser.",
    url: "https://astolixgen.com/tools",
  },
  alternates: { canonical: "https://astolixgen.com/tools" },
};

const FEATURED = ["ai-resume-builder", "ats-resume-checker", "cover-letter-generator", "job-application-email-generator"];

/** The two best tools on the site — highlighted on their cards below. */
const HIGHLIGHTED = ["ai-resume-builder", "ats-resume-checker"];

export default function ToolsHub() {
  const featured = TOOLS.filter((t) => FEATURED.includes(t.slug));
  const rest = TOOLS.filter((t) => !FEATURED.includes(t.slug));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AstolixGen Free Career Tools",
    itemListElement: TOOLS.map((t, i) => ({
      "@type": "ListItem", position: i + 1, name: t.name,
      url: `https://astolixgen.com/tools/${t.slug}`,
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="bg-glow absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-20 sm:px-6 sm:pt-24">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">AstolixGen Career Platform</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            A resume that gets <span className="text-gradient">past the software</span> — and impresses the human
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
            Free tools to build, check and tailor your resume for Pakistan, the Gulf, Europe, North
            America, Australia and New Zealand. No sign-up. Your documents are processed in your
            browser — only text you send via an optional AI button leaves your browser (to OpenAI
            via our server, not stored).
          </p>
          <figure className="mt-8 max-w-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/batch-c/tools.jpg" alt="A hand-tool set arranged in rows: hammer, wrenches, pliers and screwdrivers" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
            <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Wilfredor (CC0)</figcaption>
          </figure>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/tools/ai-resume-builder" className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition hover:brightness-110">
              Build my resume — free
            </Link>
            <Link href="/tools/ats-resume-checker" className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent">
              Check my resume against a job
            </Link>
          </div>
          <div className="mt-10 grid max-w-3xl grid-cols-2 gap-4 text-center">
            {[["70", "career tools & guides"], ["17", "country guides"]].map(([n, l]) => (
              <div key={l} className="card-border rounded-2xl px-3 py-4">
                <p className="font-display text-2xl font-bold text-white">{n}</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-slate-400">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading eyebrow="Start here" title="The four tools most people need" align="left" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {featured.map((t, i) => {
            const best = HIGHLIGHTED.includes(t.slug);
            return (
              <Reveal key={t.slug} delay={(i % 2) * 90}>
                <Link
                  href={`/tools/${t.slug}`}
                  className={best
                    ? "card-border group block h-full rounded-2xl border-accent/50 bg-accent/[0.04] p-6 transition hover:-translate-y-1 hover:border-accent/60"
                    : "card-border group block h-full rounded-2xl p-6 transition hover:-translate-y-1 hover:border-accent/40"}
                >
                  {best && (
                    <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                      ★ Best
                    </span>
                  )}
                  <h3 className={best ? "mt-3 font-display text-lg font-semibold text-white group-hover:text-accent" : "font-display text-lg font-semibold text-white group-hover:text-accent"}>{t.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{t.tagline}</p>
                  <p className="mt-3 text-sm font-semibold text-accent">Open tool →</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading eyebrow="All tools" title="Every free career tool" description="Each tool does one job properly. Most tools run entirely in your browser — read our privacy approach on the tool pages." align="left" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((t, i) => (
              <Reveal key={t.slug} delay={(i % 3) * 80}>
                <Link href={`/tools/${t.slug}`} className="card-border group block h-full rounded-2xl p-5 transition hover:-translate-y-1 hover:border-accent/40">
                  <h3 className="font-display text-base font-semibold text-white group-hover:text-accent">{t.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{t.tagline}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading eyebrow="Country formats" title="Resume builders by country" description="Conventions differ: a photo is normal in Riyadh and a rejection risk in New York; Italy expects a GDPR line; Germany wants certificates. Pick your market and build with the right rules." align="left" />
          <div className="mt-8 flex flex-wrap gap-2">
            {COUNTRIES.map((c) => (
              <Link key={c.slug} href={`/resume-builder/${c.slug}`} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">
                Resume for {c.name}
              </Link>
            ))}
          </div>
          <h3 className="mt-10 font-display text-lg font-semibold text-white">By situation & role</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {ROLE_PAGES.map((r) => (
              <Link key={r.slug} href={`/resume-builder/${r.slug}`} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">
                {r.name} resume
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="card-border rounded-2xl p-8">
            <h2 className="font-display text-2xl font-bold text-white">Honest about how this works</h2>
            <div className="mt-4 grid gap-6 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
              <p><strong className="text-slate-200">No fake AI claims.</strong> The smart help here is transparent, rule-based assistance running in your browser — strong verbs, structure checks, keyword matching. It never invents experience, and every line stays editable.</p>
              <p><strong className="text-slate-200">No ATS guarantees.</strong> Employers use different systems and settings. Our checker prepares you properly and explains its limits — anyone promising a guaranteed pass is selling something.</p>
              <p><strong className="text-slate-200">Private by design.</strong> Resumes are sensitive. Nothing you type is sent to our servers, indexed or used for advertising. Your work is not saved — closing the page discards it, except in the Resume Builder, where it auto-saves only on your own device. The only exception is text you send via an optional AI button, which goes through our server to OpenAI and is not stored by us.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
