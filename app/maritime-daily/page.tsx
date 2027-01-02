import Link from "next/link";
import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { posts } from "@/lib/data";
import { PostCards } from "@/components/BlogList";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Maritime Daily | AstolixGen",
    description: "Regular original posts on maritime climate awareness and change: ocean warming, sea-level rise, coastal communities and what it means for Pakistan's coast. Every post carries its sources and a credited photo.",
    url: "https://astolixgen.com/maritime-daily",
  },
  twitter: {
    card: "summary",
    title: "Maritime Daily | AstolixGen",
    description: "Regular original posts on maritime climate awareness and change: ocean warming, sea-level rise, coastal communities and what it means for Pakistan's coast. Every post carries its sources and a credited photo.",
  },
  alternates: { canonical: "https://astolixgen.com/maritime-daily" },
  title: "Maritime Daily",
  description:
    "Regular original posts on maritime climate awareness and change: ocean warming, sea-level rise, coastal communities and what it means for Pakistan's coast. Every post carries its sources and a credited photo.",
};

export default function MaritimeDailyPage() {
  const maritime = [...posts]
    .filter((p) => p.category === "Maritime Daily")
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Maritime Sea
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Maritime Daily
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              Regular original posts on maritime climate awareness and change — ocean warming,
              sea-level rise, coastal erosion, shipping and the sea&apos;s effect on weather. Written
              in plain language, with a credited photo and a full list of sources on every post.
              Awareness only: no project data, no unverified local figures.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Maritime series"
          title="Latest maritime posts"
          description="Newest first. Each post is also listed in the main Blog."
        />
        <div className="mt-10">
          {maritime.length === 0 ? (
            <p className="text-slate-400">No Maritime Daily posts yet — check back soon.</p>
          ) : (
            <PostCards list={maritime} />
          )}
        </div>
      </section>
    </>
  );
}
