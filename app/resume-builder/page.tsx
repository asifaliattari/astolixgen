import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { COUNTRIES, ROLE_PAGES } from "@/lib/career";

export const metadata: Metadata = {
  title: "Resume Builder by Country — Pakistan, Gulf, Europe, USA, Canada, Australia",
  description:
    "Country-specific resume and CV guidance with a free builder: Pakistan, India, Bangladesh, Saudi Arabia, UAE, Qatar, Kuwait, Bahrain, Oman, Germany, Italy, the UK, the USA, Canada, Australia and New Zealand — plus fresh graduate, software engineer, data analyst and office assistant guides.",
  alternates: { canonical: "https://astolixgen.com/resume-builder" },
};

export default function ResumeBuilderIndex() {
  const regions = Array.from(new Set(COUNTRIES.map((c) => c.region)));
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <nav className="text-xs text-slate-500">
        <Link href="/" className="hover:text-accent">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/tools" className="hover:text-accent">Career Tools</Link> <span aria-hidden="true">/</span>{" "}
        <span className="text-slate-300">Resume Builder by Country</span>
      </nav>
      <div className="mt-6">
        <SectionHeading
          eyebrow="Country resume guides"
          title="One builder, the right rules for every market"
          description="A photo is normal in Riyadh and a rejection risk in New York. Italy expects a GDPR line; Germany wants certificates; Australia accepts four pages. Choose your target country for its exact conventions — then build with them applied."
          align="left"
        />
      </div>
      <figure className="mt-10 max-w-3xl">
        <img src="/images/batch-e/resume-builder.jpg" alt="A career fair hall with employer booths" className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <figcaption className="mt-2 text-center text-xs text-slate-500">Photo: Seattle Municipal Archives from Seattle, WA (CC BY 4.0)</figcaption>
      </figure>
      {regions.map((region) => (
        <div key={region} className="mt-12">
          <h2 className="font-display text-xl font-semibold text-white">{region}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COUNTRIES.filter((c) => c.region === region).map((c) => (
              <Link key={c.slug} href={`/resume-builder/${c.slug}`} className="card-border group block rounded-2xl p-5 transition hover:-translate-y-1 hover:border-accent/40">
                <h3 className="font-display text-base font-semibold text-white group-hover:text-accent">{c.name}</h3>
                <p className="mt-1 text-sm text-slate-400">{c.docName} · {c.length}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{c.notes[0]}</p>
              </Link>
            ))}
          </div>
        </div>
      ))}
      <div className="mt-14">
        <h2 className="font-display text-xl font-semibold text-white">By situation & role</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLE_PAGES.map((r) => (
            <Link key={r.slug} href={`/resume-builder/${r.slug}`} className="card-border group block rounded-2xl p-5 transition hover:-translate-y-1 hover:border-accent/40">
              <h3 className="font-display text-base font-semibold text-white group-hover:text-accent">{r.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{r.intro.slice(0, 110)}…</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
