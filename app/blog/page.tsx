import Link from "next/link";
import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { posts } from "@/lib/data";
import { CategoryNav, Pagination, PostCards, allCategories, paginate } from "@/components/BlogList";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  openGraph: { images: OG_IMAGES,
    title: "Blog | AstolixGen",
    description: "AstolixGen insights — practical notes on AI and automation, ocean and marine-pollution reporting, and scam-awareness guides.",
    url: "https://astolixgen.com/blog",
  },
  twitter: {
    card: "summary",
    title: "Blog | AstolixGen",
    description: "AstolixGen insights — practical notes on AI and automation, ocean and marine-pollution reporting, and scam-awareness guides.",
  },
  alternates: { canonical: "https://astolixgen.com/blog" },
  title: "Blog",
  description:
    "AstolixGen insights — practical notes on AI and automation, ocean and marine-pollution reporting, and scam-awareness guides.",
};

export default function BlogPage({ searchParams }: { searchParams: { page?: string } }) {
  const { page, totalPages, items } = paginate(posts, searchParams.page);
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Blog</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Insights, <span className="text-gradient">not hype.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              Practical notes on AI and automation, ocean and marine-pollution reporting, and scam-awareness guides — written from real work.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="All articles"
          title="Latest posts"
          description="Short, honest reads on technology that actually helps businesses."
        />
        <div className="mx-auto mt-8 max-w-4xl">
          <CategoryNav categories={allCategories(posts)} />
        </div>
        <div className="mt-10">
          <PostCards list={items} />
          <Pagination page={page} totalPages={totalPages} basePath="/blog" />
        </div>
      </section>
    </>
  );
}
