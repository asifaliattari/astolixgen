import Image from "next/image";
import Link from "next/link";
import { climateSlides } from "@/lib/climate";

/**
 * Climate awareness cards — all six topics shown at once as a grid.
 * (Replaced the one-at-a-time carousel, whose Prev/Next controls depended
 * on client-side JS and could appear dead; a server-rendered grid shows
 * every card with no JavaScript required.)
 */
export default function ClimateSlider() {
  return (
    <section
      aria-label="Climate awareness topics"
      className="mx-auto max-w-6xl px-4 pt-16 sm:px-6"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
        Climate awareness
      </p>
      <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Six ways a changing climate touches daily life
      </h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {climateSlides.map((slide) => (
          <article
            key={slide.title}
            className="card-border flex h-full flex-col overflow-hidden rounded-3xl"
          >
            <div className="relative aspect-[16/10]">
              <Image
                src={slide.image}
                alt={slide.imageAlt}
                width={800}
                height={500}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <p className="absolute bottom-3 left-3 rounded-lg bg-ink/75 px-3 py-1.5 text-xs text-slate-300">
                {slide.imageCredit}
              </p>
            </div>
            <div className="flex flex-1 flex-col bg-surface/60 p-6">
              <h3 className="font-display text-xl font-bold tracking-tight text-white">
                {slide.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{slide.text}</p>
              <div className="mt-4 rounded-xl border border-sea/25 bg-sea/5 p-4">
                <p className="text-sm leading-relaxed text-slate-200">{slide.fact}</p>
                <p className="mt-2 text-xs text-slate-500">Source: {slide.source}</p>
              </div>
              <div className="mt-auto pt-5">
                <Link
                  href={slide.href}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-5 py-2.5 text-sm font-semibold text-ink transition-all hover:brightness-110"
                >
                  {slide.cta} →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
