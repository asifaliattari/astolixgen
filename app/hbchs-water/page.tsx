import type { Metadata } from "next";
import { hbchsWater, type SectionStatus } from "@/lib/hbchs-water-data";
import { OG_IMAGES } from "@/lib/seo";

const TITLE = "HBCHS Water Schedule: Naval Colony Water Turn Today";
const DESCRIPTION =
  "Check the latest HBCHS Naval Colony water turn, the next turn and the last water date for all 4 sectors and 32 sections.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://astolixgen.com/hbchs-water" },
  openGraph: { images: OG_IMAGES,
    type: "website",
    siteName: "AstolixGen",
    title: TITLE,
    description: DESCRIPTION,
    url: "https://astolixgen.com/hbchs-water",
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const statusStyles: Record<SectionStatus, { bar: string; dot: string; label: string }> = {
  fresh: { bar: "from-emerald-500 to-teal-400", dot: "bg-emerald-400", label: "Water in last 2 days" },
  ok: { bar: "from-sky-600 to-sky-400", dot: "bg-sky-400", label: "Within about 2 weeks" },
  wait: { bar: "from-amber-500 to-amber-300", dot: "bg-amber-400", label: "Waiting about a month" },
  old: { bar: "from-red-500 to-orange-400", dot: "bg-red-400", label: "Waiting longest" },
};

export default function HbchsWaterPage() {
  const { lastUpdated, latestTurn, nextTurn, sequence, sequenceLabel, sequenceNote, sectors } =
    hbchsWater;
  const doneCount = sequence.filter((s) => s.state === "done").length;
  const nextName = sequence.find((s) => s.state === "next")?.name;

  return (
    <>
      {/* Header */}
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-16 sm:px-6 md:pt-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              HBCHS Water · Community Water App
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              HBCHS Naval Colony Water Schedule
            </h1>
            <p className="mt-5 max-w-2xl leading-relaxed text-slate-400">
              HBCHS (Naval Colony Cooperative Housing Society), Karachi. This page shows the water
              distribution turns for the Naval Colony: the latest turn, the next turn, and the
              last water date for all 4 sectors and 32 sections.
            </p>
            <p className="mt-4 max-w-2xl rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-relaxed text-slate-400">
              Note: This is an awareness app only. Turn information is first shared by Khurshid
              Khattak Sahab in the WhatsApp group, and then updated here by Asif. It is currently
              in the testing phase. When final, all operations will be run by the concerned
              society person.
            </p>
            <p className="mt-4 text-sm font-semibold text-slate-300">
              Last updated: <span className="text-accent">{lastUpdated}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Latest + Next */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-10 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <div className="h-full rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 p-6 text-white shadow-lg">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white/90">
                Today&apos;s Water Turn
              </h2>
              <p className="mt-3 font-display text-2xl font-bold sm:text-3xl">
                {latestTurn.heading}
              </p>
              <ul className="mt-3 space-y-1 text-sm leading-relaxed text-white/95">
                {latestTurn.lines.map((line) => (
                  <li key={line.label}>
                    <strong>{line.label}</strong> — {line.when}
                  </li>
                ))}
              </ul>
              <span className="mt-4 inline-block rounded-full border border-white/40 bg-white/20 px-3 py-1 text-xs font-bold">
                {latestTurn.badge}
              </span>
            </div>
          </div>
          <div>
            <div className="h-full rounded-2xl bg-gradient-to-br from-sky-700 to-sky-500 p-6 text-white shadow-lg">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white/90">
                Next Turn
              </h2>
              <p className="mt-3 font-display text-2xl font-bold sm:text-3xl">
                {nextTurn.heading}
              </p>
              <ul className="mt-3 space-y-1 text-sm leading-relaxed text-white/95">
                {nextTurn.lines.map((line) => (
                  <li key={line.label}>
                    <strong>{line.label}</strong> {line.when}
                  </li>
                ))}
              </ul>
              <span className="mt-4 inline-block rounded-full border border-white/40 bg-white/20 px-3 py-1 text-xs font-bold">
                {nextTurn.badge}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Turn sequence */}
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-8 sm:px-6">
        <div>
          <div className="card-border rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white">{sequenceLabel}</h2>
            <p className="mt-1 text-sm text-slate-400">{sequenceNote}</p>
            <ol className="mt-5 flex flex-wrap items-center gap-2">
              {sequence.map((step, i) => (
                <li key={step.name} className="flex items-center gap-2">
                  <span
                    className={
                      step.state === "done"
                        ? "min-w-[3.4rem] rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 px-2 py-2 text-center font-bold text-white"
                        : step.state === "next"
                          ? "min-w-[3.4rem] rounded-xl bg-gradient-to-br from-sky-700 to-sky-500 px-2 py-2 text-center font-bold text-white ring-4 ring-sky-500/25"
                          : "min-w-[3.4rem] rounded-xl border border-white/10 bg-white/5 px-2 py-2 text-center font-bold text-slate-300"
                    }
                  >
                    {step.name}
                    <small className="block text-[10px] font-semibold uppercase tracking-wide opacity-90">
                      Turn {step.turn}
                      {step.state === "done" ? " ✓" : step.state === "next" ? " · Next" : ""}
                    </small>
                  </span>
                  {i < sequence.length - 1 && (
                    <span aria-hidden="true" className="hidden text-slate-500 sm:inline">
                      →
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <div
              className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/10"
              role="img"
              aria-label={`${doneCount} of ${sequence.length} turns complete`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-sky-500"
                style={{ width: `${(doneCount / sequence.length) * 100}%` }}
              />
            </div>
            <p className="mt-2 flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate-400">
              <span>
                {doneCount} of {sequence.length} turns complete
              </span>
              <span>D1 next, then D2</span>
            </p>
          </div>
        </div>

        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-400">
          {(Object.keys(statusStyles) as SectionStatus[]).map((key) => (
            <li key={key} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-full ${statusStyles[key].dot}`} />
              {statusStyles[key].label}
            </li>
          ))}
        </ul>
      </section>

      {/* Sectors */}
      {sectors.map(({ sector, sections }) => (
        <section key={sector} className="mx-auto max-w-6xl px-4 pb-4 pt-10 sm:px-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-gradient-to-br from-sky-700 to-teal-500 font-display text-lg font-bold text-white">
                {sector}
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                  Sector {sector}
                </h2>
                <p className="text-xs font-semibold text-slate-400">
                  8 sections · last water date for each
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {sections.map((section) => {
              const style = statusStyles[section.status];
              const isNext =
                (sector === 1 || sector === 3) && section.name === nextName;
              return (
                <div
                  key={section.name}
                  className="card-border relative overflow-hidden rounded-2xl p-4 text-center"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${style.bar}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute right-3 top-3.5 h-2.5 w-2.5 rounded-full ${style.dot}`}
                  />
                  <p className="mt-1 font-display text-2xl font-bold text-white">
                    {section.name}
                  </p>
                  <span className="mt-1.5 inline-block rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                    Turn {section.turn}
                    {isNext ? " · Next" : ""}
                  </span>
                  <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Last water
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-200">
                    {section.lastWater}
                    {section.time ? `, ${section.time}` : ""}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6">
        <p className="text-center text-sm leading-relaxed text-slate-400">
          <strong className="text-slate-200">Data updated: {lastUpdated}</strong>
          <br />
          Send new turn updates to the administrator.
        </p>
      </section>
    </>
  );
}
