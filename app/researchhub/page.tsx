import type { Metadata } from "next";
import { ResearchDashboard } from "@/components/researchhub/ResearchHub";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Shery ResearchHub AI — From Research Idea to Research Publication",
  description:
    "Shery ResearchHub AI by AstolixGen: discover research topics from real literature, find gaps, build methods, write papers and check citations. Projects stay in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Shery ResearchHub AI | AstolixGen",
    description: "From research idea to research publication — topics, literature, gaps, methods, writing and citations in one workspace.",
    url: "https://astolixgen.com/researchhub",
  },
  alternates: { canonical: "https://astolixgen.com/researchhub" },
};

export default function ResearchHubPage() {
  return <ResearchDashboard />;
}
