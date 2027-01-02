import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { company, projects } from "@/lib/data";
import { OG_IMAGES } from "@/lib/seo";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

/** Written guide per project: who it is for, how it works, honest limits.
 *  Keyed by project slug; a project without an entry simply renders the
 *  summary, body and highlights as before. Statuses stay honest — these
 *  are concepts and R&D, not finished commercial products. */
const PROJECT_GUIDES: Record<string, { who: string; how: string; limits: string }> = {
  "agrisense-iot-concept": {
    who: "AgriSense is aimed at growers, agritech partners and environmental-monitoring teams who need field conditions visible without walking every row — particularly where water is scarce and irrigation timing decides yield. Schools and building managers are the parallel audience for the indoor air-quality testbed, where the same sensor-to-dashboard pattern monitors classrooms and offices. Because this is an R&D concept, the right early partner is someone willing to pilot, measure and give feedback, not someone expecting an off-the-shelf product today.",
    how: "The concept pairs low-cost field sensors tracking soil and environmental conditions with a dashboard that turns raw readings into plain-language guidance. Sensor nodes publish measurements to a central store, thresholds watch each stream, and the dashboard shows current state, history and alerts when a value crosses a line — for example soil drying towards an irrigation threshold. AI-assisted notes are intended to translate patterns in the readings into next actions a grower can judge, rather than leaving them with charts alone. Validation proceeds step by step, starting with indoor air-quality monitoring as a controlled testbed before field deployment.",
    limits: "Honest limits: AgriSense is active research and development, not a finished commercial product, and no deployment results are claimed for it. Sensor readings are only as good as calibration and placement, field connectivity and power are real constraints in rural areas, and AI guidance would support — never replace — a grower's judgement about their own land. Any pilot needs agreed success measures before hardware goes into the ground.",
  },
  "whatsapp-business-automation": {
    who: "This concept is for small businesses that live on WhatsApp — clinics, workshops, retailers, service providers and training institutes whose customers already message instead of emailing, and whose staff cannot answer instantly at night or during rush hours. The owner who loses enquiries because replies come hours late, and the sales team that starts each morning with no organised lead list, are exactly who this pipeline is designed for.",
    how: "When a customer messages on WhatsApp, an AI agent responds immediately, asks a few qualifying questions — what they need, where, and by when — and records the structured lead in Google Sheets or a CRM, ready for the sales team. The design uses conversational AI with workflow automation in the n8n style, so the same pattern extends naturally to appointment booking, FAQ handling, order intake and follow-up reminders. Human staff take over whenever a conversation needs judgement; the automation's job is speed, consistency and never losing a lead.",
    limits: "Honest limits: this is a concept in development, not a deployed product with measured results, and it must be adapted to each business's questions, language and handover rules before use. WhatsApp automation must follow WhatsApp Business platform policies, customers should know when they are talking to an automated assistant, and no automation should make commitments — prices, bookings, promises — that the business has not authorised it to make.",
  },
  "ai-creative-production": {
    who: "AI Creative Production, through our creative arm BlackInkMotion, is for brands that need consistent video content without a studio budget: product explainers, animated brand pieces and social content produced on a repeatable monthly rhythm. It suits businesses whose marketing is limited by production cost and turnaround rather than by ideas — and who still want human direction over scripting, pacing and final quality.",
    how: "The pipeline combines generative video and 2D animation tools with human direction, scripting and editing. Generative techniques explore visual directions quickly — many looks in the time one hand-made draft would take — then the creative team refines the chosen direction into finished pieces, typically short-form explainers of 60–90 seconds and animated brand films. The repeatable workflow is the point: templates, brand assets and review steps that make each month's content faster than starting from zero.",
    limits: "Honest limits: this is a production model being refined, described as a concept, not a catalogue of finished client films with measured campaign results. AI-generated footage still needs human review for accuracy, brand fit and artefacts, some subjects suit animation better than generated realism, and final quality depends on clear briefs and feedback — generation speeds up exploration, it does not remove creative judgement.",
  },
};

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const project = projects.find((p) => p.slug === params.slug);
  if (!project) return { title: "Project not found" };
  return {
    alternates: { canonical: `https://astolixgen.com/projects/${project.slug}` },
    title: project.title,
    description: project.summary,
    openGraph: { images: OG_IMAGES,
      title: `${project.title} | AstolixGen`,
      description: project.summary,
      url: `https://astolixgen.com/projects/${project.slug}`,
    },
    twitter: {
      card: "summary",
      title: `${project.title} | AstolixGen`,
      description: project.summary,
    },
  };
}

export default function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const project = projects.find((p) => p.slug === params.slug);
  if (!project) notFound();
  const guide = PROJECT_GUIDES[project.slug];

  return (
    <>
      <BreadcrumbJsonLd trail={[{ name: "Projects", path: "/projects" }, { name: project.title, path: `/projects/${project.slug}` }]} />
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <Link href="/projects" className="text-sm text-slate-500 transition-colors hover:text-accent">
              ← All projects
            </Link>
            <div className="mt-4">
              <span className="rounded-full border border-accent/30 bg-ink/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                {project.status}
              </span>
            </div>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {project.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">{project.summary}</p>
            {project.image && (
              <figure className="mt-8 max-w-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.image} alt={project.title} className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
                {project.imageCredit && (
                  <figcaption className="mt-2 text-right text-xs text-slate-500">{project.imageCredit}</figcaption>
                )}
              </figure>
            )}
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <div className="space-y-4 leading-relaxed text-slate-300">
              {project.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {guide && (
              <div className="mt-10 space-y-8">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">Who it is for</h2>
                  <p className="mt-3 leading-relaxed text-slate-400">{guide.who}</p>
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">How it works</h2>
                  <p className="mt-3 leading-relaxed text-slate-400">{guide.how}</p>
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">Honest limitations</h2>
                  <p className="mt-3 leading-relaxed text-slate-400">{guide.limits}</p>
                </div>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              {project.tags.map((t) => (
                <span key={t} className="rounded-md bg-white/5 px-3 py-1.5 text-xs text-slate-400">
                  {t}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="card-border rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-white">Highlights</h2>
              <ul className="mt-4 space-y-3">
                {project.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-viol" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {h}
                  </li>
                ))}
              </ul>
              <Link
                href="/contact"
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
              >
                {company.primaryCta}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
