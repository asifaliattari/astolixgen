import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import Reveal from "@/components/Reveal";
import { services } from "@/lib/data";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Services | AstolixGen",
    description: "AstolixGen services: AI solutions, AI automation & agents, software & web development, data & analytics, IoT solutions, AI creative studio, and AI education & training.",
    url: "https://astolixgen.com/services",
  },
  twitter: {
    card: "summary",
    title: "Services | AstolixGen",
    description: "AstolixGen services: AI solutions, AI automation & agents, software & web development, data & analytics, IoT solutions, AI creative studio, and AI education & training.",
  },
  alternates: { canonical: "https://astolixgen.com/services" },
  title: "Services",
  description:
    "AstolixGen services: AI solutions, AI automation & agents, software & web development, data & analytics, IoT solutions, AI creative studio, and AI education & training.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Services</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Seven ways we <span className="text-gradient">build for you.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              From AI assistants to IoT monitoring — every service is delivered as a working
              system, scoped honestly and built to last.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="All services"
          title="Pick a starting point"
          description="Each service page covers what we offer, real use cases, and how to get started."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 3) * 90}>
              <ServiceCard service={s} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <SectionHeading
            eyebrow="Live demos"
            title="Try before you talk to us"
            description="Seven interactive demos running live in your browser. Pick one and see what we build."
            align="left"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { slug: "ai-solutions", image: "/images/batch-b/demos-ai-solutions.jpg", title: "Sentiment Analyzer", blurb: "Instant text sentiment scoring." },
              { slug: "ai-automation-agents", image: "/images/batch-b/demos-ai-automation-agents.jpg", title: "Agent Workflow Simulator", blurb: "Watch an automation agent run." },
              { slug: "software-web-development", image: "/images/batch-b/demos-software-web-development.jpg", title: "Landing-Page Builder", blurb: "Build a page live, section by section." },
              { slug: "data-analytics", image: "/images/batch-b/demos-data-analytics.jpg", title: "Mini KPI Dashboard", blurb: "Filterable sales KPIs and charts." },
              { slug: "iot-solutions", image: "/images/batch-b/demos-iot-solutions.jpg", title: "Sensor Simulator", blurb: "Live virtual sensor telemetry." },
              { slug: "ai-creative-studio", image: "/images/batch-b/demos-ai-creative-studio.jpg", title: "Procedural Art Generator", blurb: "Seeded generative artwork." },
              { slug: "ai-education-training", image: "/images/batch-b/demos-ai-education-training.jpg", title: "Interactive AI Quiz", blurb: "Test your AI basics." },
            ].map((d, i) => (
              <Reveal key={d.slug} delay={(i % 3) * 90}>
                <Link
                  href={`/demos/${d.slug}`}
                  className="card-border group block rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-accent/40"
                >
                  {d.image && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={d.image} alt={d.title} className="mb-4 aspect-[16/9] w-full rounded-xl object-cover" loading="lazy" />
                    </>
                  )}
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    Live demo
                  </p>
                  <h3 className="mt-2 font-display text-base font-semibold text-white transition-colors group-hover:text-accent">
                    {d.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">{d.blurb}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
