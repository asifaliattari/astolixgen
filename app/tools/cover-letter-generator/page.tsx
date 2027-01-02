import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import CoverLetter from "@/components/career/CoverLetter";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Cover Letter Generator — Tailored, Honest, Editable" },
  description:
    "Generate a professional cover letter from the role, company and tone you choose — built only from facts you provide, fully editable before you send it. Italy's GDPR authorisation line is added automatically for Italian applications.",
  openGraph: { images: OG_IMAGES,
    title: "Free Cover Letter Generator | AstolixGen",
    description: "Tailored cover letters from your real details — no invented qualifications, no copied templates. Edit, copy or download.",
    url: "https://astolixgen.com/tools/cover-letter-generator",
  },
  alternates: { canonical: "https://astolixgen.com/tools/cover-letter-generator" },
};

export default function Page() {
  return (
    <ToolShell
      title="Cover Letter Generator"
      lede="A cover letter has one job: connect your real experience to this specific role, in the employer's own priorities. Enter your facts, choose a tone, and edit the result until it sounds like you — because it must be you who defends every line in the interview."
      related={[
        { href: "/tools/ai-resume-builder", label: "Resume Builder" },
        { href: "/tools/job-application-email-generator", label: "Application Email Generator" },
        { href: "/tools/professional-summary-generator", label: "Summary Generator" },
        { href: "/tools/ats-resume-checker", label: "ATS Resume Checker" },
      ]}
    >
      <figure className="mb-8 max-w-3xl">
        <img src="/images/batch-d/cover-letter-generator.jpg" alt="A 1921 application cover letter for a radio station job" className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <figcaption className="mt-2 text-center text-xs text-slate-500">Photo: Unknown author (Public domain)</figcaption>
      </figure>
      <CoverLetter />
      <ToolGuide slug="cover-letter-generator" name="Cover Letter Generator" />
    </ToolShell>
  );
}
