import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DAILY_TOOLS, DAILY_TOOL_GUIDES, getDailyTool } from "@/lib/daily-tools";
import {
  ImageResizer, ImageCompressor, PasswordGenerator, JwtSecretGenerator, UnitConverter, AgeCalculator, WordCounter, ImageMagnifier, HealthTracker,
} from "@/components/daily-tools/DailyTools";
import { MathEquationEditor } from "@/components/daily-tools/MathEquationEditor";
import { PdfEditor } from "@/components/daily-tools/PdfEditor";
import { OG_IMAGES, metaDescription } from "@/lib/seo";

const COMPONENTS: Record<string, () => React.JSX.Element> = {
  "image-resizer": ImageResizer,
  "image-compressor": ImageCompressor,
  "password-generator": PasswordGenerator,
  "jwt-secret-generator": JwtSecretGenerator,
  "unit-converter": UnitConverter,
  "age-calculator": AgeCalculator,
  "word-counter": WordCounter,
  "magnifier": ImageMagnifier,
  "health-tracker": HealthTracker,
  "math-equation-editor": MathEquationEditor,
  "pdf-editor": PdfEditor,
};

export function generateStaticParams() {
  return DAILY_TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getDailyTool(slug);
  if (!tool) return {};
  return {
    title: `${tool.name} — Free Daily Tool`,
    description: metaDescription(tool.lede),
    openGraph: { images: OG_IMAGES, title: `${tool.name} | AstolixGen`, description: tool.lede, url: `https://astolixgen.com/daily-tools/${slug}` },
    alternates: { canonical: `https://astolixgen.com/daily-tools/${slug}` },
  };
}

export default async function DailyToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getDailyTool(slug);
  const Tool = COMPONENTS[slug];
  if (!tool || !Tool) notFound();
  const related = DAILY_TOOLS.filter((t) => t.slug !== slug);
  const guide = DAILY_TOOL_GUIDES[slug];
  const faq = [...(tool.faq ?? []), ...(guide?.faq ?? [])];
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="bg-glow absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6">
          <nav className="text-xs text-slate-500">
            <Link href="/" className="hover:text-accent">Home</Link> <span aria-hidden="true">/</span>{" "}
            <Link href="/daily-tools" className="hover:text-accent">Daily Tools</Link> <span aria-hidden="true">/</span>{" "}
            <span className="text-slate-300">{tool.name}</span>
          </nav>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{tool.emoji} {tool.name}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">{tool.lede}</p>
          {guide && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-400">{guide.about}</p>
          )}
          {tool.image && (
            <figure className="mt-8 max-w-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tool.image} alt={tool.name} className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              {tool.imageCredit && (
                <figcaption className="mt-2 text-right text-xs text-slate-500">{tool.imageCredit}</figcaption>
              )}
            </figure>
          )}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"><Tool /></section>
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-8 border-t border-white/5 pt-10 md:grid-cols-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">How to use</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-400">
              {tool.howTo.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Example</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{tool.example}</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Limitations</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{tool.limits}</p>
          </div>
        </div>
        {guide && (
          <div className="mt-10 max-w-3xl">
            <h2 className="font-display text-lg font-semibold text-white">Tips</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-400">
              {guide.tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        )}
      </section>
      {faq.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="border-t border-white/5 pt-10">
            <h2 className="font-display text-lg font-semibold text-white">Frequently asked questions</h2>
            <div className="mt-4 space-y-4">
              {faq.map((f) => (
                <div key={f.q}>
                  <h3 className="text-sm font-semibold text-white">{f.q}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h2 className="font-display text-lg font-semibold text-white">More daily tools</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {related.map((r) => (
              <Link key={r.slug} href={`/daily-tools/${r.slug}`} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">
                {r.emoji} {r.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
