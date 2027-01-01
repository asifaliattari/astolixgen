import type { Metadata } from "next";

// Demo only: sample listings are made up, so the page stays out of search
// results and out of app/sitemap.ts until real listings exist.
export const metadata: Metadata = {
  title: "Karachi Homes Map (demo)",
  description: "A demo map of houses for sale and rent in Karachi, with sample listings.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/karachi-homes" },
};

export default function KarachiHomesPage() {
  return (
    <div className="pt-16">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div>
          <h1 className="font-display text-xl font-bold text-white">Karachi Homes Map</h1>
          <p className="text-sm text-slate-400">
            Demo with sample houses. Houses you add stay in your own browser.
          </p>
        </div>
        <a
          href="/karachi-homes/map.html"
          className="shrink-0 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5"
        >
          Full screen
        </a>
      </div>
      <iframe
        src="/karachi-homes/map.html"
        title="Karachi homes map"
        allow="geolocation"
        className="block h-[calc(100dvh-150px)] min-h-[520px] w-full border-0"
      />
    </div>
  );
}
