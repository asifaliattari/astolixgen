import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import EmailGenerator from "@/components/career/EmailGenerator";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Job Application Email Generator — HR, Follow-Up, Recruiter & Thank-You Emails" },
  description:
    "Generate professional job emails in seconds: send your resume to HR, apply for a vacancy, follow up politely, contact a recruiter, request an internship, apply for entry-level roles, or thank an interviewer. Short, medium and formal versions.",
  openGraph: { images: OG_IMAGES,
    title: "Free Job Application Email Generator | AstolixGen",
    description: "Seven professional job email types in three lengths — generated from your details, ready to copy and send.",
    url: "https://astolixgen.com/tools/job-application-email-generator",
  },
  alternates: { canonical: "https://astolixgen.com/tools/job-application-email-generator" },
};

export default function Page() {
  return (
    <ToolShell
      title="Job Application Email Generator"
      lede="Most applications travel by email — and a sloppy email can bury a strong resume. Pick the email type, choose a length, and get a clean, professional draft with the right subject line. Personalise it, attach your PDF resume, and send."
      related={[
        { href: "/tools/ai-resume-builder", label: "Resume Builder" },
        { href: "/tools/cover-letter-generator", label: "Cover Letter Generator" },
        { href: "/tools/reference-request-email-generator", label: "Reference Request Email" },
        { href: "/tools/ats-resume-checker", label: "ATS Resume Checker" },
      ]}
    >
      <figure className="mb-8 max-w-3xl">
        <img src="/images/batch-d/job-application-email-generator.jpg" alt="An email inbox on a computer screen" className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <figcaption className="mt-2 text-center text-xs text-slate-500">Photo: PNHTHINH (CC BY-SA 4.0)</figcaption>
      </figure>
      <EmailGenerator />
      <ToolGuide slug="job-application-email-generator" name="Job Application Email Generator" />
    </ToolShell>
  );
}
