import Link from "next/link";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import books from "@/lib/books.json";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  twitter: {
    card: "summary",
    title: "Learning Library | AstolixGen",
    description: "51 free titles on AI, data, and IoT — 41 illustrated books and 10 concise guides, written for researcher and publication students.",
  },
  alternates: { canonical: "https://astolixgen.com/learn" },
  title: "Free Books on AI, Data, Python, Power BI and IoT",
  description: "Read 51 free books and guides online: AI, machine learning, Python, SQL, Power BI, IoT, automation and maritime climate. No sign-up.",
  openGraph: { images: OG_IMAGES,
    title: "Learning Library | AstolixGen",
    description:
      "51 free titles on AI, data, and IoT — 41 illustrated books and 10 concise guides, written for researcher and publication students.",
    url: "https://astolixgen.com/learn",
    type: "website",
  },
};

/** Book numbers run in subject order, so each subject is one range. */
const SUBJECTS = [
  { id: "ocean-climate", name: "Ocean and climate", from: 51, to: 51, about: "Safety, precautions and life at sea as the climate changes." },
  { id: "ai-basics", name: "AI and machine learning basics", from: 1, to: 10, about: "Start here: what AI is, how models learn, and how to check that they work." },
  { id: "deep-learning", name: "Deep learning and language models", from: 11, to: 20, about: "PyTorch, image and sequence models, transformers, prompts, RAG and AI agents." },
  { id: "data", name: "Data analytics and Power BI", from: 21, to: 28, about: "SQL, Excel to Power BI, DAX, data models, dashboards and telling a story with data." },
  { id: "iot", name: "IoT and sensors", from: 29, to: 38, about: "Devices, ESP32 projects, MQTT, TinyML, air quality, farming and IoT security." },
  { id: "automation", name: "Automation and AI for business", from: 39, to: 45, about: "Process automation, no-code tools, APIs, chatbots and what automation costs and saves." },
  { id: "careers", name: "Ethics, learning path and careers", from: 46, to: 50, about: "AI ethics, a learning roadmap, portfolios, publishing research and career paths." },
];

export default function LearnPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Free learning library
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              51 titles. <span className="text-gradient">Zero cost.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-400">
              Illustrated, practical books and concise guides on AI, machine learning, data analytics,
              Power&nbsp;BI, IoT, automation, and maritime safety — written for researcher and
              publication students. Read them all right here, free.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <nav aria-label="Subjects" className="flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 transition hover:border-accent/50 hover:text-accent"
            >
              {s.name}
            </a>
          ))}
        </nav>
        {SUBJECTS.map((s) => (
        <div key={s.id} id={s.id} className="scroll-mt-20 pt-12">
        <h2 className="font-display text-2xl font-bold tracking-tight text-white">{s.name}</h2>
        <p className="mb-6 mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{s.about}</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {books.filter((b) => b.number >= s.from && b.number <= s.to).map((b, i) => (
            <Reveal key={b.slug} delay={(i % 5) * 60}>
              <Link
                href={`/learn/${b.slug}`}
                className="card-border group block overflow-hidden rounded-2xl transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                  {b.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={b.cover}
                      alt={`${b.title} cover`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-white/5 p-4 text-center text-sm text-slate-500">
                      {b.title}
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold text-accent backdrop-blur">
                    {b.number >= 31 && b.number <= 40 ? "Concise guide" : `Book ${b.number}`}
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="line-clamp-2 min-h-[2.6em] text-sm font-semibold leading-snug text-white group-hover:text-accent">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {b.words.toLocaleString()} words · {b.chapters} chapters
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        </div>
        ))}
      </section>
    </>
  );
}
