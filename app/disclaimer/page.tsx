import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Disclaimer | AstolixGen",
    description:
      "Disclaimer for AstolixGen (astolixgen.com): educational content only, not professional advice, AI-generated illustrations are labelled, external links, and advertising disclosure.",
    url: "https://astolixgen.com/disclaimer",
  },
  twitter: {
    card: "summary",
    title: "Disclaimer | AstolixGen",
    description:
      "Disclaimer for AstolixGen (astolixgen.com): educational content only, not professional advice, AI-generated illustrations are labelled, external links, and advertising disclosure.",
  },
  alternates: { canonical: "https://astolixgen.com/disclaimer" },
  title: "Disclaimer",
  description:
    "Disclaimer for AstolixGen (astolixgen.com): educational content only, not professional advice, AI-generated illustrations are labelled, external links, and advertising disclosure.",
};

const linkCls = "text-accent underline underline-offset-4 hover:text-white";

export default function DisclaimerPage() {
  return (
    <>
      {/* Page header */}
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Disclaimer
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Read this <span className="text-gradient">first.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              The short version: this website is for learning. It is not a
              substitute for advice from a qualified professional, and
              anything you decide based on it is your own responsibility.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-10">
          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Educational purposes only
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              The articles, guides, books, tools and demos on astolixgen.com
              are provided for general educational and informational purposes
              only. We work to keep them accurate and to cite our sources —
              see our{" "}
              <Link href="/editorial-policy" className={linkCls}>
                Editorial Policy
              </Link>{" "}
              — but we cannot guarantee that every page is complete, current
              or free of errors. Science, technology and regulations change,
              and a page may not reflect the latest information.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Not professional advice
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              Nothing on this site is professional, legal, financial,
              medical, engineering or other regulated advice, and nothing
              here creates a professional relationship between you and
              AstolixGen. Before acting on anything you read here — a
              business, legal, financial, health or safety decision — consult
              a qualified professional who knows your situation. Environmental
              information on this site, including any map or detection shown
              as &ldquo;potential&rdquo;, is not an official warning and does
              not replace guidance from the responsible authorities.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              AI-generated illustrations and illustrative data
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              Some illustrations and diagrams on this site are generated or
              assisted by AI tools. AI-generated illustrations are labelled
              as such where they appear, and they are illustrations — not
              photographs of real events, people or places. Photographs are
              credited to their photographers or sources. Sample figures in
              demos and concept screens are illustrative example data, not
              live readings or real results, and are labelled that way where
              they appear.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              External links
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              This site links to external websites — for example the sources
              behind our articles — for reference and further reading. We do
              not control those sites, and a link is not an endorsement of
              their content, products or services. External pages may change
              or disappear, and their own terms and privacy policies apply
              when you visit them.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Advertising disclosure
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              This site may display advertising through Google AdSense. Where
              ads appear, they are served by Google and its partners, who may
              use cookies as described in our{" "}
              <Link href="/privacy" className={linkCls}>
                Privacy Policy
              </Link>
              . Advertising does not influence our editorial content, and an
              advertisement on this site is not an endorsement by AstolixGen
              of the advertised product or service. You can review or change
              your advertising cookie choices at any time through the
              &ldquo;Cookie settings&rdquo; link in the footer of every page.
            </p>
          </Reveal>

          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Corrections and contact
            </h2>
            <p className="mt-3 leading-relaxed text-slate-400">
              If you find an error on this site, or believe something here
              should be corrected or removed, please tell us through the{" "}
              <Link href="/contact" className={linkCls}>
                contact page
              </Link>
              . Corrections are made openly, as described in our{" "}
              <Link href="/editorial-policy" className={linkCls}>
                Editorial Policy
              </Link>
              . This disclaimer may be updated from time to time; the version
              on this page is the current one.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
