import type { Metadata } from "next";
import { ProjectWorkspace } from "@/components/researchhub/ResearchHub";

export const metadata: Metadata = {
  title: "Research Project — Shery ResearchHub AI",
  description: "Work on your research project in the Shery ResearchHub AI workspace.",
};

export default function ResearchProjectPage({ params }: { params: { id: string } }) {
  return <ProjectWorkspace projectId={params.id} />;
}
