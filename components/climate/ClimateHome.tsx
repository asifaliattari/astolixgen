import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { climateChallenges, hubCategories, MIT_NOTE } from "@/lib/climate";

/** Why Climate Action Matters — 10 challenge cards, each linking to a real page. */
export function WhyMatters() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <SectionHeading
        eyebrow="Why climate action matters"
        title="Ten challenges, one planet"
        description="The problems are connected — and so are the solutions. Each card leads to a page that explains the problem, the evidence and what can help."
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {climateChallenges.map((c, i) => (
          <Reveal key={c.title} delay={(i % 3) * 90}>
            <Link
              href={c.href}
              className="card-border group block h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-sea/40"
            >
              <h3 className="font-display text-base font-semibold text-white transition-colors group-hover:text-sea">
                {c.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{c.desc}</p>
              <span className="mt-3 inline-block text-sm font-medium text-accent">Learn more →</span>
            </Link>
          </Reveal>
        ))}
        <Reveal delay={90}>
          <Link
            href="/climate"
            className="flex h-full flex-col justify-center rounded-2xl border border-sea/30 bg-sea/5 p-5 transition-all duration-300 hover:-translate-y-1"
          >
            <h3 className="font-display text-base font-semibold text-white">Explore all topics</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Six learning areas, from climate science to adaptation — with sources and student research ideas.
            </p>
            <span className="mt-3 inline-block text-sm font-medium text-sea">Open the Learning Centre →</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/** Explore Climate & Environment — the Learning Centre preview (6 categories). */
export function HubPreview() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <SectionHeading
        eyebrow="Climate Knowledge & Learning Centre"
        title="Explore Climate & Environment"
        description="Plain-language explanations for general readers, with deeper references for students. Every topic answers: what is the problem, why does it happen, who is affected, what is the evidence, and what can help?"
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {hubCategories.map((c, i) => (
          <Reveal key={c.title} delay={(i % 3) * 90}>
            <Link
              href={c.href}
              className="card-border group block h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
            >
              <h3 className="font-display text-base font-semibold text-white transition-colors group-hover:text-accent">
                {c.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{c.desc}</p>
              <span className="mt-3 inline-block text-sm font-medium text-accent">Explore →</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** BlueGuard AI showcase strip — public description only. No code, no backend info, no live tool link. */
export function BlueGuardStrip() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <Reveal>
        <div className="bg-grid relative overflow-hidden rounded-3xl border border-white/10 px-6 py-12 sm:px-12">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-sea/10" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
              Our environmental technology mission
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              BlueGuard AI — Intelligent Technology for Marine and Environmental Protection
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">
              BlueGuard AI is an environmental technology initiative exploring how artificial
              intelligence, digital reporting, geospatial information and connected monitoring
              systems can support the detection, reporting and response to marine and
              environmental threats.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                "Live detection: working prototype",
                "AI model: research stage",
                "Student access: login, 10 uses a day",
              ].map((s) => (
                <span key={s} className="rounded-full border border-white/15 bg-ink/60 px-3.5 py-1.5 text-xs font-medium text-slate-200">
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/blueguard"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
              >
                Explore BlueGuard AI
              </Link>
              <Link
                href="/blueguard#student-access"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
              >
                How student access works
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** Student Research & Innovation strip — links to the hub and to ResearchHub. */
export function ResearchStrip() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <SectionHeading
        eyebrow="Student Research & Innovation"
        title="Research the solution, build the future"
        description="Practical research topics, real datasets and honest methods — for students, researchers and young innovators who want to work on climate problems with technology."
      />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Reveal>
          <Link
            href="/research"
            className="card-border group block h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sea/40"
          >
            <h3 className="font-display text-lg font-semibold text-white group-hover:text-sea">
              Climate research ideas
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              AI for oil-spill detection, heat mapping, water-quality IoT, flood risk and more —
              each with a problem statement, method, datasets and honest limitations.
            </p>
            <span className="mt-4 inline-block text-sm font-medium text-accent">See the research ideas →</span>
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <Link
            href="/researchhub"
            className="card-border group block h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
          >
            <h3 className="font-display text-lg font-semibold text-white group-hover:text-accent">
              Shery ResearchHub AI
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Our free research workspace: literature search, gap finder, citation checker and
              journal finder — built for students writing real papers.
            </p>
            <span className="mt-4 inline-block text-sm font-medium text-accent">Open ResearchHub →</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/** Pakistan & Local Climate Challenges strip. */
export function PakistanStrip() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <Reveal>
        <div className="card-border relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
            Pakistan &amp; local climate challenges
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Climate change is already here — <span className="text-gradient">in Karachi, in Sindh, across Pakistan</span>
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">
            Heatwaves, monsoon floods, water scarcity and coastal pollution are not distant
            problems. Pakistan’s 2025 monsoon floods killed 910 people and affected over
            5 million (WHO / NDMA, September 2025) — and Karachi’s coast faces its own
            pollution pressures. Local students, universities and communities can work on
            practical solutions.
          </p>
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
  );
}

/** MIT Climate & Energy Prize note — participation wording only, no logo, no affiliation claim. */
export function MitNote() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
      <Reveal>
        <div className="rounded-2xl border border-white/10 bg-surface/60 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            MIT Climate &amp; Energy Prize
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">{MIT_NOTE}</p>
          <p className="mt-3 text-sm">
            <a
              href="https://cep.mit.edu/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:text-white"
            >
              cep.mit.edu ↗
            </a>
          </p>
        </div>
      </Reveal>
    </section>
  );
}
