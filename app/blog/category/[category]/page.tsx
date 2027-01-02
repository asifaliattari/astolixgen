import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import {
  CategoryNav,
  Pagination,
  PostCards,
  allCategories,
  categorySlug,
  paginate,
  postCategory,
} from "@/components/BlogList";
import { posts } from "@/lib/data";
import { OG_IMAGES } from "@/lib/seo";

const CATEGORY_INTROS: Record<string, string> = {
  Climate:
    "Climate change explained from Pakistan's coast: heat, floods, ocean warming and the adaptation choices that follow.",
  "Maritime Daily":
    "Regular original posts on maritime climate awareness: ocean warming, sea-level rise, shipping and coastal communities, each with its sources.",
  "Marine Pollution":
    "Oil slicks, plastic and harbour pollution — how satellite monitoring spots potential slicks and what cleanup actually involves.",
  "Tech & Society":
    "Technology and society beyond our climate focus: AI tools, online scams and how to verify what machines tell you.",
};

function categoryForSlug(slug: string): string | undefined {
  return allCategories(posts).find((c) => categorySlug(c) === slug);
}

export function generateStaticParams() {
  return allCategories(posts).map((c) => ({ category: categorySlug(c) }));
}

export function generateMetadata({ params }: { params: { category: string } }): Metadata {
  const category = categoryForSlug(params.category);
  if (!category) return { title: "Category not found" };
  const description =
    CATEGORY_INTROS[category] ?? `AstolixGen articles in the ${category} category.`;
  return {
    alternates: { canonical: `https://astolixgen.com/blog/category/${params.category}` },
    title: `${category} articles`,
    description,
    openGraph: { images: OG_IMAGES,
      title: `${category} articles | AstolixGen`,
      description,
      url: `https://astolixgen.com/blog/category/${params.category}`,
    },
  };
}

export default function BlogCategoryPage({
  params,
  searchParams,
}: {
  params: { category: string };
  searchParams: { page?: string };
}) {
  const category = categoryForSlug(params.category);
  if (!category) notFound();
  const inCategory = posts.filter((p) => postCategory(p) === category);
  const { page, totalPages, items } = paginate(inCategory, searchParams.page);

  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Blog category</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {category}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              {CATEGORY_INTROS[category] ??
                `Articles from the AstolixGen team in the ${category} category.`}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Articles"
          title={`Latest in ${category}`}
          description={`${inCategory.length} article${inCategory.length === 1 ? "" : "s"} in this category, newest first.`}
        />
        <div className="mx-auto mt-8 max-w-4xl">
          <CategoryNav categories={allCategories(posts)} active={category} />
        </div>
        <div className="mt-10">
          <PostCards list={items} />
          <Pagination
            page={page}
            totalPages={totalPages}
            basePath={`/blog/category/${params.category}`}
          />
        </div>
      </section>
    </>
  );
}
