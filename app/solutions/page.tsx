import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  alternates: { canonical: "https://astolixgen.com/solutions" },
  title: { absolute: "Climate Solutions: Cost, Feasibility and Limits | AstolixGen" },
  description:
    "Eight climate challenges and the solutions that address them — with feasibility, cost, limitations and an honest proven-or-experimental label for each.",
};

type Row = {
  challenge: string;
  solution: string;
  how: string;
  feasibility: "Low" | "Medium" | "High";
  cost: "Low" | "Medium" | "High";
  limits: string;
  status: "Proven" | "Experimental" | "In development";
};

const rows: Row[] = [
  {
    challenge: "Oil spills and marine slicks",
    solution: "Satellite detection + rapid reporting (BlueGuard AI)",
    how: "Satellites flag possible slicks; a shared map and reporting flow get the picture to the people who can act.",
    feasibility: "Medium",
    cost: "Low",
    limits: "Detections are “potential” until confirmed; no free ship-tracking covers the Pakistan coast today.",
    status: "In development",
  },
  {
    challenge: "Floods",
    solution: "Flood early warning (Google Flood Hub)",
    how: "River-flood forecasts up to 7 days ahead in 80 countries, plus local drainage and evacuation planning.",
    feasibility: "High",
    cost: "Low",
    limits: "Urban flash flooding is harder to forecast than river flooding; warnings need a local response plan to help.",
    status: "Proven",
  },
  {
    challenge: "Heatwaves",
    solution: "Heat action plans + cool roofs + trees",
    how: "Early warnings, cool roofs, shade and tree planting — the Ahmedabad model, running since 2013.",
    feasibility: "High",
    cost: "Low",
    limits: "Needs a city plan and funding; cool roofs and trees take time to scale.",
    status: "Proven",
  },
  {
    challenge: "Water scarcity",
    solution: "Rainwater harvesting + drip irrigation",
    how: "Catch rain where it falls, fix leaks, and water crops drop by drop instead of flooding fields.",
    feasibility: "High",
    cost: "Low",
    limits: "Needs storage and maintenance; groundwater still needs shared rules, or it keeps falling.",
    status: "Proven",
  },
  {
    challenge: "Air pollution",
    solution: "Monitoring + clean transport",
    how: "Open PM2.5 monitoring (OpenAQ), cleaner vehicles and less burning — with the data published openly.",
    feasibility: "Medium",
    cost: "Medium",
    limits: "Few monitors cover whole cities; cleaning the air needs policy, not just sensors.",
    status: "Proven",
  },
  {
    challenge: "Plastic and marine waste",
    solution: "Collection before rivers + circular economy",
    how: "Waste collection upstream, repair and reuse, and recycling that actually recycles — not just moves the problem.",
    feasibility: "Medium",
    cost: "Medium",
    limits: "Works at small scale; the system needs funding, sorting and markets for recycled material.",
    status: "Proven",
  },
  {
    challenge: "Deforestation and land degradation",
    solution: "Restoration + satellite monitoring",
    how: "Protect what stands, restore with native species and farmer-managed regrowth, and watch it all from space.",
    feasibility: "High",
    cost: "Low",
    limits: "Restoration takes years; planted trees must survive, not just be counted.",
    status: "Proven",
  },
  {
    challenge: "Coastal erosion and sea-level rise",
    solution: "Mangroves + dunes + set-back zones",
    how: "Nature-based defences that absorb storm energy, hold soil and shelter fish — cheaper than concrete, and alive.",
    feasibility: "Medium",
    cost: "Low",
    limits: "Needs space and protection from cutting; cannot stop the sea alone — emissions cuts still matter.",
    status: "Proven",
  },
];

function Chip({ label, tone }: { label: string; tone: "sea" | "accent" | "viol" | "slate" }) {
  const cls =
    tone === "sea"
      ? "border-sea/40 bg-sea/10 text-sea"
      : tone === "accent"
        ? "border-accent/40 bg-accent/10 text-accent"
        : tone === "viol"
          ? "border-viol/40 bg-viol/10 text-viol"
          : "border-white/15 bg-white/5 text-slate-400";
  return <span className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${cls}`}>{label}</span>;
}

export default function SolutionsPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Solutions &amp; Innovation
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Ideas That Can <span className="text-gradient">Become Solutions</span>
            </h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-400">
              Eight challenges, eight approaches — each with feasibility, cost and
              limitations stated plainly, and labelled proven or experimental. Nothing
              here is called a solution until it has been tested.
            </p>
            <figure className="mt-8 max-w-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/solutions.jpg" alt="Wind turbines in a green field" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Steve Barnes (CC BY-SA 2.0)</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="space-y-6">
          {rows.map((r, i) => (
            <Reveal key={r.challenge}>
              <article className="card-border rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                      Challenge {i + 1}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                      {r.challenge}
                    </h2>
                  </div>
                  <Chip
                    label={r.status}
                    tone={r.status === "Proven" ? "sea" : r.status === "In development" ? "accent" : "viol"}
                  />
                </div>
                <p className="mt-3 max-w-3xl text-base font-semibold text-slate-200">
                  Solution: {r.solution}
                </p>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">{r.how}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Chip label={`Feasibility: ${r.feasibility}`} tone="slate" />
                  <Chip label={`Cost: ${r.cost}`} tone="slate" />
                </div>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">Limitations: </span>
                  {r.limits}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <div className="card-border rounded-3xl p-6 sm:p-10">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              What AstolixGen is doing
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-slate-400">
              BlueGuard AI works on the first row — satellite detection and rapid
              reporting for marine pollution. The Learning Centre explains the rest, and
              the research hub gives students ideas to test. None of it is finished.
              All of it is honest about where it stands.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/blueguard"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
              >
                Explore BlueGuard AI
              </Link>
              <Link
                href="/research"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
              >
                Student research ideas
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
