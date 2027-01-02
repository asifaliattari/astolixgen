import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ToolShell from "@/components/career/ToolShell";
import ToolRunner from "@/components/career/ToolRunner";
import ToolGuide from "../ToolGuide";
import { TOOLS } from "@/lib/career-tools";
import { OG_IMAGES } from "@/lib/seo";

const pageTools = TOOLS.filter((t) => t.kind === "runner" || t.kind === "builder");

export function generateStaticParams() {
  return pageTools.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const tool = pageTools.find((t) => t.slug === params.slug);
  if (!tool) return { title: "Tool not found" };
  return {
    title: `${tool.name} — Free`,
    description: `${tool.tagline} Free, private and instant — runs in your browser on AstolixGen.`,
    openGraph: { images: OG_IMAGES,
      title: `${tool.name} | AstolixGen Career Tools`,
      description: tool.tagline,
      url: `https://astolixgen.com/tools/${tool.slug}`,
    },
    alternates: { canonical: `https://astolixgen.com/tools/${tool.slug}` },
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = pageTools.find((t) => t.slug === params.slug);
  if (!tool) notFound();
  const related = TOOLS.filter((t) => t.slug !== tool.slug && t.kind === "dedicated")
    .map((t) => ({ href: `/tools/${t.slug}`, label: t.name }));

  return (
    <ToolShell title={tool.name} lede={tool.tagline} related={related}>
      <div className="mb-8 max-w-3xl text-sm leading-relaxed text-slate-400">
        <p>{tool.intro}</p>
      </div>
      {tool.image && (
        <figure className="mb-8 max-w-3xl">
          <img src={tool.image} alt={tool.imageAlt ?? tool.name} className="aspect-[16/9] w-full rounded-2xl object-cover" />
          {tool.imageCredit && <figcaption className="mt-2 text-center text-xs text-slate-500">{tool.imageCredit}</figcaption>}
        </figure>
      )}
      {tool.kind === "runner" ? (
        <ToolRunner slug={tool.slug} />
      ) : (
        <div className="card-border rounded-2xl p-8">
          <h2 className="font-display text-xl font-semibold text-white">Build it in the Resume Builder</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
            This path runs inside the free Resume Builder: step-by-step sections, country formats,
            six templates, live preview and PDF export. Read the guide on this page first, then open
            the builder and {tool.audience === "career-change" ? "start with your summary — it must answer 'why the change?' before the reader asks" : "pick the Fresh Graduate template"}.
          </p>
          <Link href={tool.audience ? `/tools/ai-resume-builder?audience=${tool.audience}` : "/tools/ai-resume-builder"} className="mt-5 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition hover:brightness-110">
            Open the Resume Builder
          </Link>
        </div>
      )}
      {tool.tips.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-lg font-semibold text-white">Tips that make the difference</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-400">
            {tool.tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      )}
      <ToolGuide slug={tool.slug} name={tool.name} />
    </ToolShell>
  );
}
