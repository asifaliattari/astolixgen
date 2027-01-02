import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import ResumeBuilder from "@/components/career/ResumeBuilder";
import BuilderLandingSections from "@/components/career/BuilderLandingSections";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free AI Resume Builder — ATS-Friendly, Country Formats, Print / Save as PDF" },
  description:
    "Build a professional, ATS-friendly resume step by step: 6 templates, country formats for Pakistan, Saudi Arabia, UAE, Germany, Italy, the USA, Canada, Australia and more. Smart summary and bullet help, real-time preview, PDF and Word export. Free, no sign-up, fully private — runs in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free AI Resume Builder | AstolixGen",
    description: "Step-by-step resume builder with country-specific formats, 6 ATS-safe templates, smart writing help and PDF export. Nothing is uploaded — it all runs in your browser.",
    url: "https://astolixgen.com/tools/ai-resume-builder",
  },
  alternates: { canonical: "https://astolixgen.com/tools/ai-resume-builder" },
};

export default function Page() {
  return (
    <ToolShell
      title="AI Resume Builder"
      lede="Build a complete resume step by step — personal details, summary, experience, education, skills and more — with country-correct formatting, six templates, a live preview and PDF export. The free smart writing help runs on transparent patterns in your browser; optional “AI” buttons, when set up, rewrite your facts through our server with OpenAI. It only ever works with facts you provide."
      related={[
        { href: "/tools/ats-resume-checker", label: "ATS Resume Checker" },
        { href: "/tools/cover-letter-generator", label: "Cover Letter Generator" },
        { href: "/tools/job-application-email-generator", label: "Application Email Generator" },
        { href: "/resume-builder", label: "Country resume guides" },
      ]}
    >
      <figure className="mb-8 max-w-3xl">
        <img src="/images/batch-d/ai-resume-builder.jpg" alt="A sample resume page with sections for experience and education" className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <figcaption className="mt-2 text-center text-xs text-slate-500">Photo: DoubleCritch (CC0)</figcaption>
      </figure>
      <ResumeBuilder />
      <div className="prose-sm mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">How it works</h2>
          <p className="mt-2">Work through the ten steps on the left; the preview on the right updates as you type. Your work auto-saves on this device only, so you can leave and return. Choose your target country first — the guidance box shows that market's rules for length, photos and spelling.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Built for ATS screening</h2>
          <p className="mt-2">Most large employers screen with applicant tracking systems before a human reads anything. Every export from this builder uses a single column, standard section headings and selectable text — the three things parsers handle reliably. Then run the ATS Checker against your target job description.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honesty is the strategy</h2>
          <p className="mt-2">The summary generator and bullet improver only reword your own facts. Recruiters verify claims in interviews and reference checks; a resume that survives verification beats a decorated one every time. Add your real numbers — they are the strongest lines you own.</p>
        </div>
      </div>
      <BuilderLandingSections />
      <ToolGuide slug="ai-resume-builder" name="AI Resume Builder" />
    </ToolShell>
  );
}
