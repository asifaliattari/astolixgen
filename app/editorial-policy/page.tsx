import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Editorial Policy | AstolixGen",
    description:
      "How AstolixGen publishes: who writes and reviews our articles and books, how facts are checked against cited sources, how AI is used, and how corrections are made.",
    url: "https://astolixgen.com/editorial-policy",
  },
  twitter: {
    card: "summary",
    title: "Editorial Policy | AstolixGen",
    description:
      "How AstolixGen publishes: who writes and reviews our articles and books, how facts are checked against cited sources, how AI is used, and how corrections are made.",
  },
  alternates: { canonical: "https://astolixgen.com/editorial-policy" },
  title: "Editorial Policy",
  description:
    "How AstolixGen publishes: who writes and reviews our articles and books, how facts are checked against cited sources, how AI is used, and how corrections are made.",
};

export default function EditorialPolicyPage() {
  return (
    <>
      {/* Page header */}
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Editorial Policy
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              How we <span className="text-gradient">publish.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              The short version: everything on this site is written by the
              AstolixGen team, checked against its sources before it goes
              live, and corrected in the open when we get something wrong.
            </p>
            <figure className="mt-8 max-w-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/editorial-policy.jpg" alt="A newspaper printing press" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Sue Clark (Public domain)</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Policy */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-10">
          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Who writes and reviews
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              Articles, books and guides on this site are written by members
              of the AstolixGen team and reviewed by another member of the
              team before publication. Articles carry an
              author&apos;s name; books are credited to AstolixGen as a whole.
              If you want to know who is behind the company, the{" "}
              <a href="/about" className="text-accent underline underline-offset-4 hover:text-white">
                About page
              </a>{" "}
              introduces the team.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              How facts are checked
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              Stories and explainers carry a list of sources, and the
              figures in them are checked against those sources before
              publication. Where a number comes from an official report,
              a regulator, an academic paper or a newsroom, the source is
              named and linked so a reader can check it themselves. Claims
              we cannot verify from a source are not published as facts —
              they are labelled as what they are: estimates, projections,
              illustrative examples, or our own opinion.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              How AI is used
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              AI tools assist with drafting and editing, and with producing
              illustrations and diagrams for the learning library. AI does
              not publish on its own: every published figure is checked
              against its cited source by a person before it goes live,
              and every article is read by a member of the team first.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Corrections
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              When we find a mistake — or a reader points one out — we fix
              it on the page and mark the change with a dated{" "}
              <em className="text-slate-200">&ldquo;Updated&rdquo;</em> note
              on the corrected page, so it is clear what changed and when.
              If you spot an error, please tell us through the{" "}
              <a href="/contact" className="text-accent underline underline-offset-4 hover:text-white">
                contact page
              </a>
              . We do not silently rewrite published pages to make them
              look fresh.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
