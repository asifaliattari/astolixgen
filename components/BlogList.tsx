import Link from "next/link";
import Reveal from "@/components/Reveal";
import { authorForPost } from "@/lib/authors";
import type { BlogPost } from "@/lib/posts";

export function categorySlug(category: string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function readTimeOf(post: BlogPost): string {
  const words = post.body.join(" ").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export function postCategory(post: BlogPost): string {
  return post.category ?? "Climate";
}

export function allCategories(allPosts: BlogPost[]): string[] {
  const seen: string[] = [];
  for (const p of allPosts) {
    const c = postCategory(p);
    if (!seen.includes(c)) seen.push(c);
  }
  return seen;
}

export function CategoryNav({
  categories,
  active,
}: {
  categories: string[];
  active?: string;
}) {
  const chip = (isActive: boolean) =>
    isActive
      ? "rounded-full bg-accent px-3.5 py-1.5 text-sm font-medium text-ink"
      : "rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-slate-300 transition-colors hover:border-accent/50 hover:text-white";
  return (
    <nav aria-label="Blog categories" className="flex flex-wrap gap-2">
      <Link href="/blog" className={chip(!active)}>
        All articles
      </Link>
      {categories.map((c) => (
        <Link key={c} href={`/blog/category/${categorySlug(c)}`} className={chip(active === c)}>
          {c}
        </Link>
      ))}
    </nav>
  );
}

export function PostCards({ list }: { list: BlogPost[] }) {
  return (
    <div className="mx-auto grid max-w-4xl gap-5">
      {list.map((post, i) => {
        const author = authorForPost(post);
        return (
          <Reveal key={post.slug} delay={Math.min(i, 6) * 80}>
            <article className="card-border group block rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 sm:p-8">
              {post.image && (
                <Link href={`/blog/${post.slug}`} aria-label={post.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.image}
                    alt={post.title}
                    className="mb-5 aspect-[16/9] w-full rounded-xl object-cover"
                    loading="lazy"
                  />
                </Link>
              )}
              <p className="text-xs text-slate-500">
                <Link
                  href={`/blog/category/${categorySlug(postCategory(post))}`}
                  className="font-medium text-accent hover:underline"
                >
                  {postCategory(post)}
                </Link>
                {" · "}
                {post.date} · {readTimeOf(post)}
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-white transition-colors group-hover:text-accent sm:text-2xl">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-2 leading-relaxed text-slate-400">{post.excerpt}</p>
              <p className="mt-4 text-sm text-slate-500">
                By{" "}
                <Link href={author.profileUrl} className="font-medium text-slate-300 hover:text-accent">
                  {author.name}
                </Link>
              </p>
              <Link
                href={`/blog/${post.slug}`}
                className="mt-3 inline-flex items-center text-sm font-medium text-accent"
              >
                Read article
                <svg className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  basePath,
}: {
  page: number;
  totalPages: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;
  const href = (n: number) => (n <= 1 ? basePath : `${basePath}?page=${n}`);
  const btn =
    "rounded-lg border border-white/15 px-3.5 py-1.5 text-sm text-slate-300 transition-colors hover:border-accent/50 hover:text-white";
  return (
    <nav aria-label="Blog pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={href(page - 1)} className={btn}>
          ← Previous
        </Link>
      )}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) =>
        n === page ? (
          <span key={n} aria-current="page" className="rounded-lg bg-accent px-3.5 py-1.5 text-sm font-semibold text-ink">
            {n}
          </span>
        ) : (
          <Link key={n} href={href(n)} className={btn}>
            {n}
          </Link>
        )
      )}
      {page < totalPages && (
        <Link href={href(page + 1)} className={btn}>
          Next →
        </Link>
      )}
    </nav>
  );
}

export const POSTS_PER_PAGE = 9;

export function paginate<T>(list: T[], rawPage: string | undefined) {
  const totalPages = Math.max(1, Math.ceil(list.length / POSTS_PER_PAGE));
  const parsed = Number.parseInt(rawPage ?? "1", 10);
  const page = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), totalPages) : 1;
  return {
    page,
    totalPages,
    items: list.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE),
  };
}
