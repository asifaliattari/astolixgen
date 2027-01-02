import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import ShareButtons from "@/components/ShareButtons";
import AuthorBox from "@/components/AuthorBox";
import { authorForPost } from "@/lib/authors";
import { readTimeOf } from "@/components/BlogList";
import { posts, SITE_URL } from "@/lib/data";
import { pageTitle, metaDescription } from "@/lib/seo";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

type RichPart = string | { href: string; text: string } | { bold: string };

/** Render body text with a minimal safe link syntax: [text](url),
 * plus **bold** markers.
 * Only http(s) and root-relative URLs become links; everything else,
 * including any HTML in the source strings, renders as plain text
 * (React escapes it by default). */
function renderRichText(text: string) {
  const parts: RichPart[] = [];
  const re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] !== undefined) parts.push({ href: m[2], text: m[1] });
    else parts.push({ bold: m[3] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.map((part, i) =>
    typeof part === "string" ? (
      <span key={i}>{part}</span>
    ) : "bold" in part ? (
      <strong key={i}>{part.bold}</strong>
    ) : part.href.startsWith("/") ? (
      <Link
        key={i}
        href={part.href}
        className="text-accent underline underline-offset-2 hover:text-white"
      >
        {part.text}
      </Link>
    ) : (
      <a
        key={i}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent underline underline-offset-2 hover:text-white"
      >
        {part.text}
      </a>
    )
  );
}

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = posts.find((p) => p.slug === params.slug);
  if (!post) return { title: "Article not found" };
  return {
    alternates: { canonical: `https://astolixgen.com/blog/${post.slug}` },
    title: pageTitle(post.title),
    description: metaDescription(post.excerpt),
    openGraph: {
      title: `${post.title} | AstolixGen`,
      description: post.excerpt,
      url: `https://astolixgen.com/blog/${post.slug}`,
      type: "article",
      ...(post.image ? { images: [{ url: `https://astolixgen.com${post.image}` }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | AstolixGen`,
      description: post.excerpt,
      images: post.image ? [`https://astolixgen.com${post.image}`] : undefined,
    },
  };
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = posts.find((p) => p.slug === params.slug);
  if (!post) notFound();

  const sameCategory = post.category
    ? posts.filter((p) => p.slug !== post.slug && p.category === post.category)
    : [];
  const rest = posts.filter(
    (p) => p.slug !== post.slug && !(post.category && p.category === post.category)
  );
  const others = [...sameCategory, ...rest].slice(0, 2);
  const author = authorForPost(post);
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    ...(post.image ? { image: [`https://astolixgen.com${post.image}`] } : {}),
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: {
      "@type": "Person",
      name: author.name,
      url: `https://astolixgen.com${author.profileUrl}`,
    },
    publisher: {
      "@type": "Organization",
      name: "AstolixGen",
      url: "https://astolixgen.com",
    },
    mainEntityOfPage: `https://astolixgen.com/blog/${post.slug}`,
  };

  return (
    <>
      <BreadcrumbJsonLd trail={[{ name: "Articles", path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <article className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-3xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <Link href="/blog" className="text-sm text-slate-500 transition-colors hover:text-accent">
              ← All articles
            </Link>
            <p className="mt-6 text-xs text-slate-500">
              By{" "}
              <Link href={author.profileUrl} className="font-medium text-slate-300 transition-colors hover:text-accent">
                {author.name}
              </Link>
              {" · "}
              Published {post.date} · Last updated {post.updated ?? post.date} · {readTimeOf(post)}
              {post.category ? (
                <>
                  {" · "}
                  <Link
                    href={`/blog/category/${post.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    className="transition-colors hover:text-accent"
                  >
                    {post.category}
                  </Link>
                </>
              ) : null}
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-400">{post.excerpt}</p>
            {post.image && (
              <figure className="mt-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image}
                  alt={post.title}
                  className="aspect-[16/9] w-full rounded-2xl object-cover"
                  loading="eager"
                />
                {post.imageCredit && (
                  <figcaption className="mt-2 text-right text-xs text-slate-500">
                    {post.imageCredit}
                  </figcaption>
                )}
              </figure>
            )}
          </Reveal>
        </div>
      </article>

      <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="space-y-5 text-[1.05rem] leading-relaxed text-slate-300">
            {post.body.map((p, i) => {
              if (
                p.startsWith("Keywords:") ||
                p.startsWith("Sources:") ||
                p.startsWith("References:")
              )
                return null;
              return (
                <Fragment key={i}>
                  {p.startsWith("## ") ? (
                    <h2 className="pt-1 font-display text-2xl font-bold text-white">
                      {renderRichText(p.slice(3))}
                    </h2>
                  ) : (
                    <p>{renderRichText(p)}</p>
                  )}
                  {post.bodyImages
                    ?.filter((img) => img.after === i)
                    .map((img) => (
                      <figure key={img.src} className="py-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.src}
                          alt={img.alt}
                          className="aspect-[16/9] w-full rounded-2xl object-cover"
                          loading="lazy"
                        />
                        {img.credit && (
                          <figcaption className="mt-2 text-right text-xs text-slate-500">
                            {img.credit}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                </Fragment>
              );
            })}
          </div>
        </Reveal>

        {post.sources && post.sources.length > 0 && (
          <Reveal className="mt-10">
            <div className="card-border rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-white">References</h2>
              <p className="mt-2 text-sm text-slate-400">
                Figures are drawn from the sources below; projections and quoted arguments are
                labelled as such in the text.
              </p>
              <ul className="mt-4 space-y-2.5">
                {post.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-accent underline-offset-4 hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}

        <Reveal className="mt-10">
          <AuthorBox author={author} />
        </Reveal>

        <Reveal className="mt-10">
          <div className="flex justify-center">
            <ShareButtons url={`${SITE_URL}/blog/${post.slug}`} title={post.title} />
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <div className="card-border rounded-2xl p-6 text-center sm:p-8">
            <h2 className="font-display text-xl font-bold text-white">
              Want this applied to your business?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Tell us what you&apos;re working on — we&apos;ll give you an honest take on what
              would help.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
            >
              Get in touch
            </Link>
          </div>
        </Reveal>

        {others.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display text-xl font-bold text-white">Keep reading</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {others.map((o) => (
                <Link
                  key={o.slug}
                  href={`/blog/${o.slug}`}
                  className="card-border group rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40"
                >
                  <p className="text-xs text-slate-500">{o.date}</p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-white transition-colors group-hover:text-accent">
                    {o.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
