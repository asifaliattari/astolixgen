import Link from "next/link";
import Image from "next/image";

/** Homepage hero: global-climate headline, subhead, 3 CTAs, Earth photo. */
export default function Hero() {
  return (
    <section className="bg-grid bg-glow relative overflow-hidden pt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-16 sm:px-6 md:pt-24 lg:grid-cols-2">
        {/* Copy */}
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-accent">
            <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-accent" />
            Understand the Challenge. Research the Solution. Build the Future.
          </p>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            The Future of Our Planet Needs{" "}
            <span className="text-gradient">Intelligent Solutions</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            From climate change and ocean pollution to environmental monitoring and
            sustainable innovation, AstolixGen explores how technology and research can help
            create a better-informed and more resilient world.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/climate"
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3.5 text-sm font-semibold text-ink shadow-lg shadow-accent/20 transition-all hover:shadow-accent/40 hover:brightness-110"
            >
              Explore Climate Challenges
              <svg className="ml-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link
              href="/blueguard"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
            >
              Discover BlueGuard AI
            </Link>
            <Link
              href="/research"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
            >
              Student Research &amp; Innovation
            </Link>
          </div>
        </div>

        {/* Visual: Earth from space — the climate mission, in one picture */}
        <div className="relative mx-auto hidden w-full max-w-md lg:block">
          <div className="absolute -inset-8 rounded-[2rem] bg-gradient-to-br from-accent/15 via-transparent to-viol/15 blur-2xl" />
          <figure className="card-border relative overflow-hidden rounded-2xl">
            <Image
              src="/blog/2026-climate-warning-ocean-heat-rising-seas-adaptation.jpg"
              alt="Earth seen from space — the blue marble"
              width={800}
              height={800}
              className="w-full"
              priority
            />
            <figcaption className="border-t border-white/10 bg-ink/80 px-4 py-3 text-xs text-slate-400">
              Earth from space. Photo: NASA Apollo 17 (public domain).
            </figcaption>
          </figure>
          {/* Floating chips */}
          <div className="absolute -left-6 top-10 animate-float rounded-xl border border-white/10 bg-surface/90 px-4 py-2.5 text-xs font-medium text-slate-300 shadow-xl" style={{ animationDelay: "1.2s" }}>
            Pollution guide <span className="text-accent">ready</span>
          </div>
          <div className="absolute -right-4 bottom-12 animate-float rounded-xl border border-white/10 bg-surface/90 px-4 py-2.5 text-xs font-medium text-slate-300 shadow-xl" style={{ animationDelay: "2.4s" }}>
            Maritime Daily <span className="text-viol">live</span>
          </div>
        </div>
      </div>
    </section>
  );
}
