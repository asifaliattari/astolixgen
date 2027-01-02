import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import ClimateSlider from "@/components/ClimateSlider";
import SectionHeading from "@/components/SectionHeading";
import { hubCategories } from "@/lib/climate";

export const metadata: Metadata = {
  alternates: { canonical: "https://astolixgen.com/climate" },
  title: "Explore Climate & Environment",
  description:
    "Plain-language climate learning: climate science, oceans, land and forests, water, energy and adaptation — with verified facts, sources and student research ideas.",
};

export default function ClimateHubPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Climate Knowledge &amp; Learning Centre
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Explore Climate &amp; <span className="text-gradient">Environment</span>
            </h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-400">
              Climate change is one of humanity&apos;s greatest challenges. Here you can learn
              what it is, why it happens, who it affects, what the evidence says, and what
              can help — in plain language, with sources for every fact and deeper
              references for students.
            </p>
            <figure className="mt-8 max-w-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/climate.jpg" alt="An orbital sunrise lighting up Earth's atmosphere" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: NASA Johnson Space Center (Public domain)</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Seven learning areas"
          title="Start with a topic"
          description="Each topic answers seven questions: what is the problem, why does it happen, who is affected, what is the evidence, what solutions exist, what technologies help, and what can you do?"
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {hubCategories.map((c, i) => (
            <Reveal key={c.title} delay={(i % 3) * 90}>
              <Link
                href={c.href}
                className="card-border group block h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sea/40"
              >
                {c.image && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.image} alt={c.title} className="mb-4 aspect-[16/9] w-full rounded-xl object-cover" loading="lazy" />
                  </>
                )}
                <h2 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-sea">
                  {c.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{c.desc}</p>
                <span className="mt-4 inline-block text-sm font-medium text-accent">Explore →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="pb-16">
        <ClimateSlider />
      </div>

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <SectionHeading
          eyebrow="Featured guides"
          title="Go deeper"
          description="Our full marine pollution guide, the daily climate posts, and the global overview — all free, all sourced."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { href: "/marine-pollution", title: "Marine Pollution Guide", desc: "What marine pollution is, where it comes from, and what coastal communities can do — written plainly, with sources." },
            { href: "/maritime-daily", title: "Maritime Daily", desc: "Original posts on the sea, climate and marine pollution. Regular original posts, free to read." },
            { href: "/blog/2026-climate-warning-ocean-heat-rising-seas-adaptation", title: "2026 Climate Warning", desc: "Record ocean heat, rising seas and the global race to adapt — the global picture, with sources." },
          ].map((item, i) => (
            <Reveal key={item.href} delay={i * 90}>
              <Link
                href={item.href}
                className="card-border group block h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
              >
                <h2 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-accent">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                <span className="mt-4 inline-block text-sm font-medium text-accent">Read →</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <div className="card-border rounded-3xl p-6 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
              Pakistan &amp; local climate challenges
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Climate change is already here — in Karachi, in Sindh, across Pakistan
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">
              Heatwaves, monsoon floods, water scarcity and coastal pollution — with
              verified Pakistan facts and ideas for how local students and communities
              can work on practical solutions.
            </p>
            <figure className="mt-8 max-w-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/pakistan.jpg" alt="Karachi skyline seen from Clifton Beach" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="lazy" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Umer07 (CC BY-SA 3.0)</figcaption>
            </figure>
            <div className="mt-6">
              <Link
                href="/climate/pakistan"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
              >
                Pakistan’s climate challenges →
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
