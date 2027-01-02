import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import books from "@/lib/books.json";
import { pageTitle } from "@/lib/seo";
import bookparts from "@/lib/bookparts.json";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

type Book = (typeof books)[number];

function getBook(slug: string): Book | undefined {
  return books.find((b) => b.slug === slug);
}

/** Book HTML is stored in <90KB chunks (deploy upload limit); reassemble. */
function getHtml(slug: string): string {
  const parts: string[] = (bookparts as Record<string, string[]>)[slug] ?? [];
  return parts
    .map((p) => fs.readFileSync(path.join(process.cwd(), "lib", "bookparts", p), "utf8"))
    .join("");
}

/** Front-matter headings that are not part of the table of contents. */
const TOC_EXCLUDE = new Set([
  "About This Book",
  "About This Guide",
  "Learning Dashboard",
  "How to Use This Book",
  "Learning Objectives",
  "Table of Contents",
]);

/**
 * Chapter-level headings for the table of contents: the 12 chapters plus
 * back matter (References, Glossary, Practice Exercises, appendices,
 * Afterword, Further Reading). Books whose chapters are <h1> list those;
 * books whose chapters are <h2> list those. Front matter, the book title
 * itself (the body carries its own title heading), and sub-sections are
 * excluded.
 */
function getToc(html: string, bookTitle: string): { id: string; title: string }[] {
  const headings: { id: string; title: string; level: number }[] = [];
  const re = /<h([12]) id="([^"]+)">(.+?)<\/h\1>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    headings.push({
      level: Number(m[1]),
      id: m[2],
      title: m[3].replace(/<[^>]+>/g, "").trim(),
    });
  }
  const chapterLevel = headings.some(
    (h) => h.level === 1 && h.title !== bookTitle && /^Chapter\b/.test(h.title),
  )
    ? 1
    : 2;
  return headings
    .filter((h) => h.level === chapterLevel)
    .filter((h) => h.title !== bookTitle && !TOC_EXCLUDE.has(h.title))
    .map(({ id, title }) => ({ id, title }));
}

/** One <h1> per page: the page title. Book HTML that uses <h1> for its chapters
 *  moves down one level; the class keeps each heading looking as before. */
function demoteHeadings(html: string): string {
  if (!/<h1[\s>]/.test(html)) return html;
  return html.replace(/<(\/?)h([1-4])(?=[\s>])/g, (_m, slash: string, level: string) =>
    slash ? `</h${Number(level) + 1}` : `<h${Number(level) + 1} class="bh${level}"`,
  );
}

/** Search description built from the book's own chapter titles. */
function bookDescription(book: Book, toc: { title: string }[], isGuide: boolean): string {
  const topics = toc
    .map((c) => c.title.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/^Chapter\s+\d+\s*[:.—–-]*\s*/i, "").replace(/^\d+[.)]\s*/, ""))
    .filter((c) => c && !/^(introduction|references|glossary|appendix|afterword|preface|conclusion|figure)/i.test(c));
  let text = `Free ${isGuide ? "short guide" : "book"} to read online, ${book.chapters} chapters, no sign-up. ${book.title}`;
  topics.forEach((topic, i) => {
    const next = `${text}${text.includes("Covers: ") ? "; " : ". Covers: "}${topic}`;
    if (i < 4 && next.length <= 158) text = next;
  });
  return /[.?!]$/.test(text) ? text : `${text}.`;
}

export function generateStaticParams() {
  return books.map((b) => ({ slug: b.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const book = getBook(params.slug);
  if (!book) return { title: "Book not found" };
  const isGuide = book.number >= 31 && book.number <= 40;
  const description = bookDescription(book, getToc(getHtml(book.slug), book.title), isGuide);
  return {
    alternates: { canonical: `https://astolixgen.com/learn/${book.slug}` },
    title: pageTitle(`${book.title} — ${isGuide ? "Free Guide" : "Free Book"}`),
    description,
    openGraph: {
      title: `${book.title} | AstolixGen Learning Library`,
      description,
      url: `https://astolixgen.com/learn/${book.slug}`,
      type: "article",
      images: book.cover ? [{ url: `https://astolixgen.com${book.cover}` }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${book.title} | AstolixGen Learning Library`,
      description,
      images: book.cover ? [`https://astolixgen.com${book.cover}`] : undefined,
    },
  };
}

export default function BookPage({ params }: { params: { slug: string } }) {
  const book = getBook(params.slug);
  if (!book) notFound();
  const html = getHtml(book.slug);
  const toc = getToc(html, book.title);
  const isGuide = book.number >= 31 && book.number <= 40;
  // Figures = <img> tags in the body HTML excluding the cover image.
  const figureCount =
    (html.match(/<img\b/g) || []).length -
    (html.match(/<img[^>]*src="[^"]*cover[^"]*"/g) || []).length;
  const idx = books.findIndex((b) => b.slug === book.slug);
  const prev = idx > 0 ? books[idx - 1] : null;
  const next = idx < books.length - 1 ? books[idx + 1] : null;

  return (
    <>
      <BreadcrumbJsonLd trail={[{ name: "Learning Library", path: "/learn" }, { name: book.title, path: `/learn/${book.slug}` }]} />
      <article className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <Link
              href="/learn"
              className="text-sm text-slate-500 transition-colors hover:text-accent"
            >
              ← All 51 titles
            </Link>
            <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr] md:items-start">
              {book.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={book.cover}
                  alt={`${book.title} cover`}
                  className="w-40 rounded-xl border border-white/10 shadow-2xl md:w-full"
                />
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  {book.number >= 31 && book.number <= 40 ? (
                    <>Concise guide {book.number - 30} of 10 · Free</>
                  ) : (
                    <>Book {book.number} of 51 · Free</>
                  )}
                </p>
                <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                  {book.title}
                </h1>
                <p className="mt-3 text-sm text-slate-500">
                  {book.words.toLocaleString()} words · {book.chapters} chapters
                  {figureCount > 0 ? " · illustrated" : ""}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Published by{" "}
                  <Link href="/learn" className="transition-colors hover:text-accent">
                    AstolixGen Learning Library
                  </Link>
                </p>
                {toc.length > 0 && (
                  <nav aria-label="Table of contents" className="card-border mt-6 rounded-2xl p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
                      {isGuide ? "In this guide" : "In this book"}
                    </p>
                    <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
                      {toc.map((s) => (
                        <li key={s.id}>
                          <a
                            href={`#${s.id}`}
                            className="text-sm text-slate-400 transition-colors hover:text-accent"
                          >
                            {s.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </article>

      <div className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        <div
          className="book-content mt-10"
          dangerouslySetInnerHTML={{ __html: demoteHeadings(html) }}
        />

        <nav className="mt-14 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
          {prev ? (
            <Link
              href={`/learn/${prev.slug}`}
              className="card-border rounded-2xl p-5 transition-colors hover:border-accent/40"
            >
              <p className="text-xs text-slate-500">
                ← Previous {prev.number >= 31 && prev.number <= 40 ? "guide" : "book"}
              </p>
              <p className="mt-1 font-semibold text-white">{prev.title}</p>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/learn/${next.slug}`}
              className="card-border rounded-2xl p-5 text-right transition-colors hover:border-accent/40"
            >
              <p className="text-xs text-slate-500">
                Next {next.number >= 31 && next.number <= 40 ? "guide" : "book"} →
              </p>
              <p className="mt-1 font-semibold text-white">{next.title}</p>
            </Link>
          )}
        </nav>

        <p className="mt-10 border-t border-white/10 pt-4 text-center text-xs text-slate-500">
          © 2026 AstolixGen. All rights reserved.
        </p>
      </div>
    </>
  );
}
