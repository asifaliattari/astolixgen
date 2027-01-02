import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COUNTRIES, ROLE_PAGES, SHORT_RESUME_GUIDES } from "@/lib/career";
import { OG_IMAGES } from "@/lib/seo";
import { pageTitle, metaDescription } from "@/lib/seo";

const ALL = [
  ...COUNTRIES.map((c) => ({ slug: c.slug, kind: "country" as const })),
  ...ROLE_PAGES.map((r) => ({ slug: r.slug, kind: "role" as const })),
];

export function generateStaticParams() {
  return ALL.map((x) => ({ slug: x.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = COUNTRIES.find((x) => x.slug === params.slug);
  if (c) {
    return {
      title: pageTitle(`Resume Format for ${c.name}: Rules & Free Builder`),
      description: `How to write a resume or CV for ${c.name}: length, photo rules, what to include and leave out, spelling and documents. Then build yours free.`,
      robots: SHORT_RESUME_GUIDES.has(c.slug) ? { index: false, follow: true } : undefined,
      alternates: { canonical: `https://astolixgen.com/resume-builder/${c.slug}` },
      openGraph: { images: OG_IMAGES,
        title: `Resume Builder for ${c.name} — ${c.docName} Format, Rules & Free Builder | AstolixGen`,
        description: `How to write a ${c.docName} for ${c.name}: recommended length (${c.length}), photo rules, what to include and omit, spelling conventions and required documents — then build yours free with the format applied.`,
        url: `https://astolixgen.com/resume-builder/${c.slug}`,
      },
      twitter: {
        card: "summary",
        title: `Resume Builder for ${c.name} — ${c.docName} Format, Rules & Free Builder | AstolixGen`,
        description: `How to write a ${c.docName} for ${c.name}: recommended length (${c.length}), photo rules, what to include and omit, spelling conventions and required documents — then build yours free with the format applied.`,
      },
    };
  }
  const r = ROLE_PAGES.find((x) => x.slug === params.slug);
  if (r) {
    return {
      title: pageTitle(`${r.name} Resume: Skills, Summary & Free Builder`),
      description: metaDescription(r.intro),
      robots: SHORT_RESUME_GUIDES.has(r.slug) ? { index: false, follow: true } : undefined,
      alternates: { canonical: `https://astolixgen.com/resume-builder/${r.slug}` },
      openGraph: { images: OG_IMAGES,
        title: `${r.name} Resume Builder — Skills, Summary & Free Templates | AstolixGen`,
        description: `${r.intro} Includes the skills employers screen for, a summary framework and practical tips — then build your ${r.name.toLowerCase()} resume free.`,
        url: `https://astolixgen.com/resume-builder/${r.slug}`,
      },
      twitter: {
        card: "summary",
        title: `${r.name} Resume Builder — Skills, Summary & Free Templates | AstolixGen`,
        description: `${r.intro} Includes the skills employers screen for, a summary framework and practical tips — then build your ${r.name.toLowerCase()} resume free.`,
      },
    };
  }
  return { title: "Resume guide not found" };
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="card-border rounded-2xl p-6">
      <h2 className="font-display text-base font-semibold text-white">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-400">
        {items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    </div>
  );
}

export default function Page({ params }: { params: { slug: string } }) {
  const c = COUNTRIES.find((x) => x.slug === params.slug);
  const r = ROLE_PAGES.find((x) => x.slug === params.slug);
  if (!c && !r) notFound();

  if (c) {
    const siblings = COUNTRIES.filter((x) => x.region === c.region && x.slug !== c.slug);
    return (
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <nav className="text-xs text-slate-500">
          <Link href="/" className="hover:text-accent">Home</Link> <span aria-hidden="true">/</span>{" "}
          <Link href="/resume-builder" className="hover:text-accent">Resume Builder by Country</Link> <span aria-hidden="true">/</span>{" "}
          <span className="text-slate-300">{c.name}</span>
        </nav>
        <h1 className="mt-5 max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Resume & CV builder for <span className="text-gradient">{c.name}</span>
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">
          In {c.name} the document is called a <strong className="text-slate-200">{c.docName}</strong>. Recommended
          length: <strong className="text-slate-200">{c.length}</strong>. Below are the conventions that decide
          whether your application looks local and professional — or foreign and risky. Then build yours free,
          with {c.name} pre-selected.
        </p>
        {c.image && (
          <figure className="mt-8 max-w-3xl">
            <img src={c.image} alt={c.imageAlt ?? c.name} className="aspect-[16/9] w-full rounded-2xl object-cover" />
            {c.imageCredit && <figcaption className="mt-2 text-center text-xs text-slate-500">{c.imageCredit}</figcaption>}
          </figure>
        )}
        <Link href={`/tools/ai-resume-builder?country=${c.slug}`} className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition hover:brightness-110">
          Build my {c.name} resume — free
        </Link>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <ListBlock title={`What to include for ${c.name}`} items={c.include} />
          <ListBlock title="What to leave out" items={c.omit} />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="card-border rounded-2xl p-6">
            <h2 className="font-display text-base font-semibold text-white">Photo, language & spelling</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400"><strong className="text-slate-200">Photo:</strong> {c.photo}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400"><strong className="text-slate-200">Spelling:</strong> {c.spelling}</p>
          </div>
          <ListBlock title="Documents employers commonly request" items={c.documents} />
        </div>
        <div className="mt-4 card-border rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Local insight</h2>
          {c.notes.map((n) => <p key={n} className="mt-2 text-sm leading-relaxed text-slate-400">{n}</p>)}
        </div>
        {c.sources && c.sources.length > 0 && (
          <div className="mt-4 card-border rounded-2xl p-6">
            <h2 className="font-display text-base font-semibold text-white">Sources</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Conventions vary by employer, sector and role — always check the job ad&apos;s own instructions first.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-400">
              {c.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">{src.label}</a>
                  <span> — {src.supports}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <h2 className="mt-12 font-display text-lg font-semibold text-white">More {c.region} guides</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {siblings.map((s) => (
            <Link key={s.slug} href={`/resume-builder/${s.slug}`} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">{s.name}</Link>
          ))}
          <Link href="/tools/ats-resume-checker" className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">ATS Resume Checker</Link>
          <Link href="/tools/cover-letter-generator" className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">Cover Letter Generator</Link>
        </div>
      </section>
    );
  }

  const role = r!;
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <nav className="text-xs text-slate-500">
        <Link href="/" className="hover:text-accent">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/resume-builder" className="hover:text-accent">Resume Builder by Country</Link> <span aria-hidden="true">/</span>{" "}
        <span className="text-slate-300">{role.name}</span>
      </nav>
      <h1 className="mt-5 max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {role.name} resume builder
      </h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">{role.intro}</p>
      {role.image && (
        <figure className="mt-8 max-w-3xl">
          <img src={role.image} alt={role.imageAlt ?? role.name} className="aspect-[16/9] w-full rounded-2xl object-cover" />
          {role.imageCredit && <figcaption className="mt-2 text-center text-xs text-slate-500">{role.imageCredit}</figcaption>}
        </figure>
      )}
      <Link href="/tools/ai-resume-builder" className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition hover:brightness-110">
        Build my {role.name} resume — free
      </Link>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <ListBlock title={`Skills ${role.name.toLowerCase()} employers screen for`} items={role.skills} />
        <ListBlock title="Tips from recruiters" items={role.tips} />
      </div>
      <div className="mt-4 card-border rounded-2xl p-6">
        <h2 className="font-display text-base font-semibold text-white">Summary framework — replace the [brackets] with your real facts</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">{role.summaryStarter}</p>
        <p className="mt-3 text-sm text-slate-400">Keywords worth mirroring honestly: {role.keywords.join(", ")}.</p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/tools/ats-resume-checker" className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">Check it with the ATS Checker</Link>
        <Link href="/tools/professional-summary-generator" className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">Summary Generator</Link>
        <Link href="/resume-builder" className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent">All country guides</Link>
      </div>
    </section>
  );
}
