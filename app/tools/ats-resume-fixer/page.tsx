import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import AtsFixer from "@/components/career/AtsFixer";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free ATS Resume Fixer — Upload Any CV, Get an ATS-Friendly Version" },
  description:
    "Upload any CV (PDF, Word, photo or text) and get back a clean, single-column ATS-friendly resume: standard headings, stronger bullets, deduped skills, plus a list of weaknesses fixed and what still needs your real facts. Free and private — everything runs in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free ATS Resume Fixer | AstolixGen",
    description: "Upload any CV, see its weaknesses, and download a fixed ATS-friendly version — without inventing any facts.",
    url: "https://astolixgen.com/tools/ats-resume-fixer",
  },
  alternates: { canonical: "https://astolixgen.com/tools/ats-resume-fixer" },
};

export default function Page() {
  return (
    <ToolShell
      title="ATS Resume Fixer"
      lede="Upload any CV and the fixer rebuilds it the way applicant tracking systems read best: standard headings in a fixed order, one clean column, stronger bullet openings, deduped skills — and it tells you honestly what it fixed and what only you can fix, because it never invents numbers or skills."
      related={[
        { href: "/tools/ats-resume-checker", label: "ATS Resume Checker" },
        { href: "/tools/ai-resume-builder", label: "Resume Builder" },
        { href: "/tools/resume-bullet-improver", label: "Bullet Point Improver" },
        { href: "/tools/ats-keyword-matcher", label: "ATS Keyword Matcher" },
      ]}
    >
      <figure className="mb-8 max-w-3xl">
        <img src="/images/batch-d/ats-resume-fixer.jpg" alt="A sample resume page being reviewed" className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <figcaption className="mt-2 text-center text-xs text-slate-500">Photo: DoubleCritch (CC0)</figcaption>
      </figure>
      <AtsFixer />
      <ToolGuide slug="ats-resume-fixer" name="ATS Resume Fixer" />
    </ToolShell>
  );
}
