import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import ProjectCard from "@/components/ProjectCard";
import Reveal from "@/components/Reveal";
import { projects } from "@/lib/data";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Projects | AstolixGen",
    description: "AstolixGen projects and R&D: the AgriSense IoT concept, WhatsApp business automation concept, and AI creative production.",
    url: "https://astolixgen.com/projects",
  },
  twitter: {
    card: "summary",
    title: "Projects | AstolixGen",
    description: "AstolixGen projects and R&D: the AgriSense IoT concept, WhatsApp business automation concept, and AI creative production.",
  },
  alternates: { canonical: "https://astolixgen.com/projects" },
  title: "Projects",
  description:
    "AstolixGen projects and R&D: the AgriSense IoT concept, WhatsApp business automation concept, and AI creative production.",
};

export default function ProjectsPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Projects</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              What we&apos;re <span className="text-gradient">building & researching.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              Concepts, prototypes and R&D — labeled honestly. No fake client work, no inflated
              claims.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Why we publish concepts, not just finished work
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              Most agency websites show only polished, completed projects. We think that hides the
              part clients actually learn from: how an idea is tested before money is spent on it.
              Every project here is labeled with its real stage — concept, prototype or active
              build — and each project page explains the problem it tackles, the approach we are
              taking, what exists today, and what would come next. If a project is a design study
              rather than a shipped product, the page says so in plain words.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="font-display text-2xl font-bold text-white">
              How a project moves through stages
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              A concept starts as research: the problem, the users, and the cheapest possible way
              to test whether the idea deserves to exist. Concepts that pass become prototypes —
              working software with real logic on sample data, like the live demos across this
              site. Prototypes that prove themselves graduate to full builds with real data,
              accounts and support. Some ideas stop at the concept stage, and that is a success
              too: it is far better to retire an idea on paper than after a costly build. If you
              would like to collaborate on, sponsor or adopt any project listed here, our contact
              page is the right place to start.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="All projects"
          title="Concepts & prototypes"
          description="Each project page explains what it is, what stage it's at, and how to get involved."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 90}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
