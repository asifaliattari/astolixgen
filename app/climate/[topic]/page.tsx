import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopicPage from "@/components/climate/TopicPage";
import { allClimateTopics, getClimateTopic } from "@/lib/climate-topics";

export function generateStaticParams() {
  return allClimateTopics.map((t) => ({ topic: t.slug }));
}

export function generateMetadata({ params }: { params: { topic: string } }): Metadata {
  const topic = getClimateTopic(params.topic);
  if (!topic) return { title: "Topic not found" };
  return {
    alternates: { canonical: `https://astolixgen.com/climate/${topic.slug}` },
    title: `${topic.title} | Explore Climate & Environment — AstolixGen`,
    description: topic.intro[0],
  };
}

export default function ClimateTopicRoute({ params }: { params: { topic: string } }) {
  const topic = getClimateTopic(params.topic);
  if (!topic) notFound();
  return <TopicPage topic={topic} />;
}
