import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopicPage from "@/components/climate/TopicPage";
import { allClimateTopics, getClimateTopic } from "@/lib/climate-topics";
import { pageTitle, metaDescription } from "@/lib/seo";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

export function generateStaticParams() {
  return allClimateTopics.map((t) => ({ topic: t.slug }));
}

export function generateMetadata({ params }: { params: { topic: string } }): Metadata {
  const topic = getClimateTopic(params.topic);
  if (!topic) return { title: "Topic not found" };
  return {
    alternates: { canonical: `https://astolixgen.com/climate/${topic.slug}` },
    title: pageTitle(topic.title),
    description: metaDescription(topic.intro[0]),
  };
}

export default function ClimateTopicRoute({ params }: { params: { topic: string } }) {
  const topic = getClimateTopic(params.topic);
  if (!topic) notFound();
  return (
    <>
      <BreadcrumbJsonLd
        trail={[
          { name: "Climate & Environment", path: "/climate" },
          { name: topic.title, path: `/climate/${topic.slug}` },
        ]}
      />
      <TopicPage topic={topic} />
    </>
  );
}
