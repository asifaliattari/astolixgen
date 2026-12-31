import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import Hero from "@/components/Hero";
import ClimateSlider from "@/components/ClimateSlider";
import { WhyMatters, HubPreview, BlueGuardStrip, ResearchStrip, PakistanStrip, MitNote } from "@/components/climate/ClimateHome";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import ProjectCard from "@/components/ProjectCard";
import ProcessSteps from "@/components/ProcessSteps";
import Reveal from "@/components/Reveal";
import { company, services, projects, posts } from "@/lib/data";

export const metadata: Metadata = {
  alternates: { canonical: "https://astolixgen.com" },
  title: "AstolixGen — Technology for a Better Planet",
  description:
    "Climate change is one of humanity's greatest challenges. At AstolixGen, we explore how artificial intelligence, technology, education and research can help communities understand environmental problems and develop practical solutions.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <ClimateSlider />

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
              title: "Climate Learning Library",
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

      <WhyMatters />
      <HubPreview />

      {/* ---- How we build it: AI as the method ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-4 sm:px-6">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            How we build it
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            AI, automation and data — <span className="text-gradient">the tools behind the mission</span>
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">
            We are builders first. AI models, automation and sensors are how we watch,
            measure and explain — not the mission itself. For example: the marine pollution
            guide and Maritime Daily are built with these same tools — AI-assisted research,
            automation and open data.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
            >
              Our services
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
            >
              Projects and experiments
            </Link>
          </div>
        </Reveal>
      </section>

      <BlueGuardStrip />
      <ResearchStrip />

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
              title: "Career Tools",
              desc: "21 free tools and guides — resume checker, builder, cover letters and more.",
            },
            {
              href: "/daily-tools",
              title: "Daily Tools",
              desc: "8 small free utilities — password generator, unit converter, health tracker.",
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

      {/* ---- ATS Resume Checker highlight ---- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Featured free tools
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Tools that respect <span className="text-gradient">your resume</span>
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">
            Two free tools for your job search — check a resume against any job, or build
            one from scratch. No sign-up, nothing invented, and your data stays in your browser.
          </p>
        </Reveal>
        <Reveal className="mt-10">
          <h3 className="font-display text-2xl font-bold tracking-tight text-white">
            Is your resume ATS-ready?
          </h3>
        </Reveal>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Free and unlimited — no account, no sign-up",
            "Nothing invented — fixes use only what your resume already says",
            "Private by design — your resume stays in your browser",
            "Transparent score — every point explained in the breakdown",
          ].map((item) => (
            <Reveal key={item}>
              <div className="card-border flex h-full items-start gap-2.5 rounded-2xl p-5">
                <svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <p className="text-sm leading-relaxed text-slate-300">{item}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Reveal>
            <figure>
              <Image
                src="/home/ats-sample-before-after.png"
                alt="Sample ATS result: score improves from 62 to 78 after auto-fix"
                width={1000}
                height={620}
                className="w-full rounded-2xl border border-white/10"
              />
              <figcaption className="mt-2 text-center text-xs text-slate-500">
                Sample — fictional resume data, not a real person&apos;s result.
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={120}>
            <figure>
              <Image
                src="/home/ats-sample-what-it-checks.png"
                alt="What the ATS checker measures: skills, keywords, structure, contact, verbs and results"
                width={1000}
                height={620}
                className="w-full rounded-2xl border border-white/10"
              />
              <figcaption className="mt-2 text-center text-xs text-slate-500">
                The checker&apos;s real scoring weights — the same for every resume.
              </figcaption>
            </figure>
          </Reveal>
        </div>
        <Reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/tools/ats-resume-checker"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
          >
            Check my resume — free
          </Link>
          <Link
            href="/tools/ats-resume-fixer"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
          >
            Fix my resume
          </Link>
        </Reveal>

        <Reveal className="mt-16">
          <h3 className="font-display text-2xl font-bold tracking-tight text-white">
            Build a resume from scratch
          </h3>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-400">
            A guided wizard with live preview, six professional templates, and AI help that
            you approve first. Download as Word or text when it is ready.
          </p>
        </Reveal>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Step-by-step wizard — personal, experience, education, skills and more",
            "6 professional templates — classic, modern, executive and more",
            "AI suggestions you approve first — nothing added without your OK",
            "Private by design — your resume data stays in your browser",
          ].map((item) => (
            <Reveal key={item}>
              <div className="card-border flex h-full items-start gap-2.5 rounded-2xl p-5">
                <svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <p className="text-sm leading-relaxed text-slate-300">{item}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Reveal>
            <figure>
              <Image
                src="/home/builder-sample-wizard.png"
                alt="AI Resume Builder wizard steps: personal, target role, summary, experience, education, skills, additional sections, import, review and next steps"
                width={1000}
                height={620}
                className="w-full rounded-2xl border border-white/10"
              />
              <figcaption className="mt-2 text-center text-xs text-slate-500">
                The builder&apos;s real wizard steps — the same order you will walk through.
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={120}>
            <figure>
              <Image
                src="/home/builder-sample-what-you-get.png"
                alt="What the AI Resume Builder gives you: templates, Word and text download, approve-first AI help, country guidance and an honest quality score"
                width={1000}
                height={620}
                className="w-full rounded-2xl border border-white/10"
              />
              <figcaption className="mt-2 text-center text-xs text-slate-500">
                Everything included — free, no mandatory registration.
              </figcaption>
            </figure>
          </Reveal>
        </div>
        <Reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/tools/ai-resume-builder"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
          >
            Build my resume — free
          </Link>
        </Reveal>
      </section>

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

      {/* ---- IoT spotlight ---- */}
      <section className="border-y border-white/5 bg-surface/40">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              IoT Spotlight — R&D Concept
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              From ideas to <span className="text-gradient">intelligent systems</span>
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              We don&apos;t just build websites and applications. We experiment with technologies
              that connect intelligent software with the physical world — like our AgriSense
              concept: sensor-based agriculture and environment monitoring with AI-assisted
              insights.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
              {[
                "Smart agriculture monitoring concepts",
                "Indoor air-quality monitoring",
                "Sensor dashboards with threshold alerts",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/projects/agrisense-iot-concept"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
              >
                See the AgriSense concept
              </Link>
              <Link
                href="/services/iot-solutions"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
              >
                IoT services
              </Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="bg-grid card-border relative overflow-hidden rounded-2xl p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-viol/15" />
              <div className="relative">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                  Field A — live concept feed
                </p>
                <div className="mt-5 grid grid-cols-2 gap-4">
                  {[
                    { k: "Soil moisture", v: "42%", d: "Optimal range" },
                    { k: "Temperature", v: "28.4°C", d: "Field sensor 03" },
                    { k: "Humidity", v: "61%", d: "Greenhouse zone" },
                    { k: "Air quality", v: "Good", d: "Indoor monitor 01" },
                  ].map((m) => (
                    <div key={m.k} className="rounded-xl border border-white/5 bg-ink/60 p-4">
                      <p className="text-xs text-slate-500">{m.k}</p>
                      <p className="mt-1 font-display text-2xl font-bold text-white">{m.v}</p>
                      <p className="mt-1 text-xs text-slate-500">{m.d}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-slate-600">
                  Illustrative concept data — not live readings.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- Selected projects ---- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeading
          eyebrow="Selected work"
          title="Projects & experiments"
          description="A few things we're building and researching. Everything is labeled honestly — concepts, prototypes and R&D."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 90}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 text-center">
          <Link href="/projects" className="inline-flex items-center text-sm font-medium text-accent hover:text-white">
            View all projects
            <svg className="ml-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </Reveal>
      </section>

      {/* ---- Process ---- */}
      <section className="border-y border-white/5 bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading
            eyebrow="How we work"
            title="From idea to running system"
            description="A straightforward process that keeps you in control at every step."
          />
          <div className="mt-10">
            <ProcessSteps />
          </div>
        </div>
      </section>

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

      <PakistanStrip />
      <MitNote />

      {/* ---- Final CTA ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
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
