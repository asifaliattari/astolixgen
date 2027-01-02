import Link from "next/link";
import type { Metadata } from "next";
import Hero from "@/components/Hero";
import { WhyMatters, BlueGuardStrip, ResearchStrip, PakistanStrip, MitNote } from "@/components/climate/ClimateHome";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import Reveal from "@/components/Reveal";
import { services, posts } from "@/lib/data";

export const metadata: Metadata = {
  alternates: { canonical: "https://astolixgen.com" },
  title: { absolute: "AstolixGen: Climate, Oceans and AI for a Better Planet" },
  description: "Free guides, articles and tools on climate change, marine pollution and AI, from a team in Karachi, Pakistan. Home of BlueGuard AI.",
};

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* ---- What we do: the mission first ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-16 sm:px-6">
        <SectionHeading
          eyebrow="Our mission"
          title="What we do"
          description="Three things, all free, all public."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/marine-pollution",
              title: "Marine Pollution Guide",
              desc: "What marine pollution is, where it comes from, and what coastal communities can do. Written plainly, with sources.",
            },
            {
              href: "/maritime-daily",
              title: "Maritime Daily",
              desc: "Original posts on the sea, climate and marine pollution. Regular original posts, free to read.",
            },
            {
              href: "/learn",
              title: "Learning Library",
              desc: "51 free books and concise guides on AI, data, automation, IoT and climate — including the maritime climate-awareness guide.",
            },
          ].map((item) => (
            <Reveal key={item.href}>
              <Link
                href={item.href}
                className="card-border group block h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
              >
                <h3 className="font-display text-base font-semibold text-white transition-colors group-hover:text-accent">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                <span className="mt-3 inline-block text-sm font-medium text-accent">Explore →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>



      <BlueGuardStrip />

      {/* ---- Insights preview ---- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeading
          eyebrow="Climate & Environment Updates"
          title="Climate updates, explained plainly"
          description="Original explainers on climate change, oceans and environmental technology — with sources."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {posts
            .filter((p) => p.category === "Climate" || p.category === "Maritime Daily")
            .slice(0, 3)
            .map((post, i) => (
            <Reveal key={post.slug} delay={i * 90}>
              <Link
                href={`/blog/${post.slug}`}
                className="card-border group flex h-full flex-col rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
              >
                <p className="text-xs text-slate-500">
                  {post.date} · {post.readTime}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-white transition-colors group-hover:text-accent">
                  {post.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{post.excerpt}</p>
                <span className="mt-4 text-sm font-medium text-accent">Read article</span>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-accent/50 hover:text-accent"
          >
            View all articles →
          </Link>
        </div>
      </section>

      <WhyMatters />
      <PakistanStrip />

      {/* ---- Free library & tools ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-16 sm:px-6">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Free to read &amp; use
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            A library, tools and research — <span className="text-gradient">free, no sign-up</span>
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {[
            {
              href: "/learn",
              title: "Learning Library",
              desc: "51 free books and concise guides on AI, data, automation and IoT.",
            },
            {
              href: "/tools",
              title: "Resume & Statistics Tools",
              desc: "Resume checker and builder, cover letters, statistics calculators and chart makers.",
            },
            {
              href: "/daily-tools",
              title: "Daily Tools",
              desc: "Small free utilities: image resizer, PDF editor, equation editor, unit converter.",
            },
            {
              href: "/maritime-daily",
              title: "Maritime Daily",
              desc: "Original research posts on the sea, climate and marine pollution.",
            },
            {
              href: "/hbchs-water",
              title: "HBCHS Water Schedule",
              desc: "Naval Colony water turns: latest turn, next turn and last water dates for 4 sectors, 32 sections.",
            },
          ].map((item) => (
            <Reveal key={item.href}>
              <Link
                href={item.href}
                className="card-border group block h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
              >
                <h3 className="font-display text-base font-semibold text-white transition-colors group-hover:text-accent">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                <span className="mt-3 inline-block text-sm font-medium text-accent">Explore →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <ResearchStrip />

      {/* ---- Capabilities ---- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeading
          eyebrow="Capabilities"
          title="What we build"
          description="Seven practice areas, one goal: intelligent systems that do real work for your business."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 3) * 90}>
              <ServiceCard service={s} />
            </Reveal>
          ))}
        </div>
      </section>

      <MitNote />

      {/* ---- Final CTA ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6">
        <Reveal>
          <div className="bg-grid relative overflow-hidden rounded-3xl border border-white/10 px-6 py-16 text-center sm:px-12">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-viol/15" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Cleaner seas start with watching. <span className="text-gradient">Help us watch.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-400">
                Have a coastline to protect, or a system to build? Talk to us — we will
                tell you honestly what AI and automation can do about it.
              </p>
              <Link
                href="/contact"
                className="mt-8 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-8 py-3.5 text-sm font-semibold text-ink shadow-lg shadow-accent/20 transition-all hover:brightness-110"
              >
                Contact us
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
