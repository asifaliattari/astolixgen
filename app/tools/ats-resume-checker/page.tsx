import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import AtsChecker from "@/components/career/AtsChecker";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free ATS Resume Checker — Score & Keyword Match Against Any Job" },
  description:
    "Paste your resume and a job description to get a compatibility score, a keyword and skills match report, missing skills, structure checks and prioritised fixes. Free and private — the analysis runs in your browser. No false guarantees: we explain exactly what the score can and cannot tell you.",
  openGraph: { images: OG_IMAGES,
    title: "Free ATS Resume Checker | AstolixGen",
    description: "Score your resume against a real job description: keyword coverage, missing skills, structure and achievement checks — with honest limits.",
    url: "https://astolixgen.com/tools/ats-resume-checker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/ats-resume-checker" },
};

export default function Page() {
  return (
    <ToolShell
      title="ATS Resume Checker"
      lede="Paste your resume and the job description you are targeting. You will get a compatibility score, the exact skills you match and miss, structure and quality checks, and a prioritised fix list — all computed locally in your browser."
      related={[
        { href: "/tools/ai-resume-builder", label: "Resume Builder" },
        { href: "/tools/ats-resume-fixer", label: "ATS Resume Fixer" },
        { href: "/tools/ats-keyword-matcher", label: "ATS Keyword Matcher" },
        { href: "/tools/resume-bullet-improver", label: "Bullet Point Improver" },
        { href: "/tools/job-description-analyzer", label: "Job Description Analyzer" },
      ]}
    >
      <figure className="mb-8 max-w-3xl">
        <img src="/images/batch-d/ats-resume-checker.jpg" alt="A completed checklist with ticked boxes" className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <figcaption className="mt-2 text-center text-xs text-slate-500">Photo: 472301 (CC0)</figcaption>
      </figure>
      <AtsChecker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the score measures</h2>
          <p className="mt-2">Recognised-skill coverage against the posting (the biggest weight), general keyword overlap, standard section structure, contact details, action-verb strength and how many of your lines carry measurable results.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">What it cannot measure</h2>
          <p className="mt-2">Every employer configures their system differently, and some screen entirely by hand. This checker cannot see your PDF's visual formatting, and no tool can promise you will pass a specific employer's screen. Treat the score as preparation, not prophecy.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">The rule that matters most</h2>
          <p className="mt-2">Only add a “missing” skill if you genuinely have it. Keyword stuffing with skills you cannot demonstrate collapses at the first interview question — and can get an application discarded for dishonesty.</p>
        </div>
      </div>
      <ToolGuide slug="ats-resume-checker" name="ATS Resume Checker" />
    </ToolShell>
  );
}
