import Link from "next/link";
import type { Author } from "@/lib/authors";

/** Author bio box shown at the end of every blog post. */
export default function AuthorBox({ author }: { author: Author }) {
  return (
    <div className="card-border flex items-start gap-4 rounded-2xl p-6">
      {author.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={author.photo}
          alt={author.name}
          className="h-16 w-16 shrink-0 rounded-2xl object-cover"
          loading="lazy"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent/30 to-viol/30 font-display text-xl font-bold text-white"
        >
          {author.initials}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Written by
        </p>
        <Link
          href={author.profileUrl}
          className="mt-1 block font-display text-lg font-bold text-white transition-colors hover:text-accent"
        >
          {author.name}
        </Link>
        <p className="text-sm text-slate-400">{author.role}</p>
        {author.expertise && (
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{author.expertise}</p>
        )}
        <Link
          href={author.profileUrl}
          className="mt-3 inline-flex items-center text-sm font-medium text-accent hover:underline"
        >
          View profile and more articles
          <svg className="ml-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
