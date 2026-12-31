import Link from "next/link";
import Reveal from "@/components/Reveal";
import type { ClimateTopic } from "@/lib/climate-topics";

/** Generic renderer for a climate topic page: intro, the 7 questions,
 * a verified-facts box, sources and related links. */
export default function TopicPage({ topic }: { topic: ClimateTopic }) {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              {topic.eyebrow}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {topic.title}
            </h1>
            {topic.intro.map((p) => (
              <p key={p.slice(0, 40)} className="mt-4 max-w-3xl leading-relaxed text-slate-400">
                {p}
              </p>
            ))}
            {topic.image && (
              <figure className="mt-8 max-w-3xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={topic.image} alt={topic.title} className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
                {topic.imageCredit && (
                  <figcaption className="mt-2 text-right text-xs text-slate-500">{topic.imageCredit}</figcaption>
                )}
              </figure>
            )}
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {topic.sections.map((s) => (
          <Reveal key={s.heading} className="mt-10 first:mt-0">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p.slice(0, 40)} className="mt-3 max-w-3xl leading-relaxed text-slate-400">
                {p}
              </p>
            ))}
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <Reveal>
          <div className="rounded-3xl border border-sea/25 bg-sea/5 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
              Evidence — verified facts
            </p>
            <ul className="mt-5 space-y-4">
              {topic.facts.map((f) => (
                <li key={f.text.slice(0, 40)} className="border-l-2 border-sea/40 pl-4">
                  <p className="text-sm leading-relaxed text-slate-200">{f.text}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Source:{" "}
                    {f.url ? (
                      <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white">
                        {f.source} ↗
                      </a>
                    ) : (
                      f.source
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <h2 className="font-display text-xl font-bold tracking-tight text-white">Sources &amp; further reading</h2>
          <ul className="mt-4 space-y-2">
            {topic.sources.map((s) => (
              <li key={s.label} className="text-sm text-slate-400">
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white">
                    {s.label} ↗
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
          <h2 className="mt-10 font-display text-xl font-bold tracking-tight text-white">Related</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {topic.related.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
              >
                {r.label} →
              </Link>
            ))}
            <Link
              href="/climate"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
            >
              All climate topics →
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
