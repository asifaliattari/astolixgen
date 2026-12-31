import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  alternates: { canonical: "https://astolixgen.com/research" },
  title: "Student Research & Innovation | AstolixGen",
  description:
    "Practical climate research for students: 12 research areas, real datasets, honest methods and real limitations. No invented papers, DOIs or datasets.",
};

const areas = [
  { title: "AI for Oil Spill Detection", desc: "Satellite imagery and machine learning to find possible slicks — and to say honestly when a detection is only potential." },
  { title: "Climate Data Analysis & Forecasting", desc: "Open climate data, trends and forecasts — from WMO records to AI weather models." },
  { title: "Marine Pollution Monitoring", desc: "What reaches the sea, where it comes from, and how satellites and reports can track it." },
  { title: "Smart Water Management", desc: "IoT sensors for water quality and level, and using open data to plan for flood and drought." },
  { title: "Urban Heat & Climate Resilience", desc: "Heat maps, cool roofs, trees and heat action plans for cities like Karachi." },
  { title: "Renewable Energy Optimisation", desc: "Solar and wind potential, rooftop estimates and storage — with real capacity data." },
  { title: "Air Quality Monitoring", desc: "PM2.5 and PM10 trends, their sources, and what monitoring can and cannot prove." },
  { title: "Coastal Erosion & Sea Level Rise", desc: "Rising seas, eroding coasts and the communities that live with them." },
  { title: "Sustainable Agriculture & Smart Farming", desc: "Water-smart farming, soil care and using data to grow more with less." },
  { title: "Waste Management & Circular Economy", desc: "Where waste goes, what can be recovered, and how repair and reuse beat dumping." },
  { title: "Biodiversity & Ecosystem Monitoring", desc: "Reefs, mangroves and forests — counting what lives there and what is being lost." },
  { title: "Climate Policy & Environmental Education", desc: "How policy, schools and communities turn evidence into action." },
];

const ideas = [
  {
    title: "AI for Oil Spill Detection from Satellite Imagery",
    problem: "Oil slicks on the sea are found late, and many coasts have no one watching. Satellites see the sea every day — can they flag possible slicks fast enough to matter?",
    question: "How accurately can open satellite data flag possible oil slicks, and how often are those flags confirmed by official sources?",
    method: "Compare satellite-based possible-slick flags (SkyTruth Cerulean, Sentinel-1 SAR) against official incident records over one region and one year. Measure precision, not just count.",
    data: "SkyTruth Cerulean detections; Copernicus Sentinel-1 SAR imagery (free, Open Access Hub); official spill records where published.",
    outcomes: "A tested precision figure for one coast, a map of where flags cluster, and a written rule for when a flag deserves a report.",
    ethics: "Never declare a spill from a satellite flag alone. Detections stay labelled “potential” until an official source confirms them.",
    limits: "No labelled training set of our own yet; cloud and sea state hide slicks; official records are incomplete in many countries.",
  },
  {
    title: "Mapping Karachi’s Heat: Where Is the City Hottest, and Why?",
    problem: "Karachi’s feels-like temperature peaked at 54 °C in 2025, but heat is not even across the city. Concrete, traffic and missing trees make some streets far hotter than others.",
    question: "Which neighbourhoods are hottest, and how much do trees, water and building density explain the difference?",
    method: "Map satellite land-surface temperature (NASA MODIS) against tree cover, building density and water bodies for one summer season. Compare with Pakistan Meteorological Department station readings.",
    data: "NASA MODIS land surface temperature (free, Earthdata); PMD station data; open street and land-cover maps.",
    outcomes: "A heat map of Karachi, a ranked list of the hottest areas, and an estimate of how much cooling trees and shade could add.",
    ethics: "Publish the map openly so residents can see their own risk; do not name individuals or single households.",
    limits: "Satellite surface temperature is not air temperature; ground stations are sparse; one season is not a climate trend.",
  },
  {
    title: "Flood Risk in Karachi: Do Early Warnings Match What Actually Floods?",
    problem: "Monsoon floods killed 910 people in Pakistan in 2025. Flood forecasts exist — but do they match the streets that actually flood?",
    question: "How well do river-flood forecasts predict the areas that flood in Karachi, and where do they miss?",
    method: "Compare Google Flood Hub forecasts (up to 7 days ahead) with observed flooding from news reports, NDMA situation reports and satellite flood maps for the 2025 monsoon.",
    data: "Google Flood Hub; NDMA situation reports; NASA MODIS flood imagery; WHO EMRO monsoon situation reports.",
    outcomes: "A hit/miss score for one city and one season, and a list of neighbourhoods the forecasts miss.",
    ethics: "Forecasts are guidance, not guarantees — say so in every output. Do not use the work to blame residents.",
    limits: "Urban flash flooding is harder to forecast than river flooding; observed-flood data is patchy; one monsoon season only.",
  },
  {
    title: "Air Quality in Karachi: What Drives PM2.5, and When Is It Worst?",
    problem: "Bad air harms health, and heatwaves make it worse. But without local measurements, Karachi’s air is argued about more than measured.",
    question: "When is PM2.5 worst in Karachi, and how much do traffic, dust, heat and season explain it?",
    method: "Analyse open PM2.5 series (OpenAQ, IQAir public data) against weather, season and traffic patterns over one year.",
    data: "OpenAQ (free API); IQAir public data; Pakistan Meteorological Department weather records.",
    outcomes: "A seasonal pattern, the worst hours and days, and a short list of the likeliest drivers — with uncertainty stated.",
    ethics: "Report measurements, not accusations. Share the data and the method so anyone can check the work.",
    limits: "Few monitors cover the whole city; open data has gaps; correlation is not proof of cause.",
  },
  {
    title: "Rooftop Solar Potential for One Karachi Neighbourhood",
    problem: "Solar is the cheapest new power in much of the world, but households need a number for their own roof — not a national average.",
    question: "How much electricity could the rooftops of one neighbourhood generate, and what would it cost and save?",
    method: "Estimate usable rooftop area from satellite imagery, apply Global Solar Atlas irradiance for Karachi, and price a typical system with local installer quotes.",
    data: "Global Solar Atlas (free, World Bank); satellite imagery; IRENA capacity data; local installer price quotes.",
    outcomes: "A per-roof estimate, a neighbourhood total, and a payback period — with the assumptions written down.",
    ethics: "State assumptions plainly; do not promise savings. A quote is not a guarantee.",
    limits: "Roof area from imagery is approximate; shading and roof condition need a site visit; prices change.",
  },
  {
    title: "Water Quality at the Tap: A Low-Cost Sensor Study",
    problem: "Rivers and groundwater carry sewage and chemicals, but testing is rare and expensive. Can low-cost sensors give a useful early warning?",
    question: "Can a low-cost sensor kit detect the main water-quality changes that matter for drinking water, and how reliable is it?",
    method: "Build a low-cost kit (temperature, pH, turbidity, conductivity), test it against a laboratory reference on a set of samples, and record where it agrees and where it fails.",
    data: "Own sensor readings; laboratory reference tests; WHO drinking-water quality guidelines as the comparison standard.",
    outcomes: "A tested error range for each sensor, a cost per test, and a plain-language guide to what the readings mean.",
    ethics: "Never tell a household their water is safe on sensor data alone — laboratory confirmation is the standard. Say so on every result.",
    limits: "Low-cost sensors miss bacteria and heavy metals; calibration drifts; the kit is a prototype, not a certified test.",
  },
];

const resources = [
  { name: "IPCC — Intergovernmental Panel on Climate Change", href: "https://www.ipcc.ch/", desc: "Assessment reports: the scientific consensus on climate change." },
  { name: "NASA Climate", href: "https://science.nasa.gov/climate-change/", desc: "Evidence, data and explainers from NASA’s climate work." },
  { name: "NOAA Climate", href: "https://www.noaa.gov/climate", desc: "Ocean, atmosphere and coral-reef data and reporting." },
  { name: "WMO — World Meteorological Organization", href: "https://wmo.int/", desc: "State of the Global Climate reports and weather data." },
  { name: "UNEP — UN Environment Programme", href: "https://www.unep.org/", desc: "Adaptation Gap Report, emissions and pollution data." },
  { name: "FAO — Food and Agriculture Organization", href: "https://www.fao.org/", desc: "Agriculture, water and food-security data." },
  { name: "OpenAQ", href: "https://openaq.org/", desc: "Free open air-quality data from monitors worldwide." },
  { name: "Global Solar Atlas", href: "https://globalsolaratlas.info/", desc: "Free solar resource maps from the World Bank." },
  { name: "SkyTruth Cerulean", href: "https://skytruth.org/", desc: "Satellite detection of possible oil slicks." },
  { name: "Global Fishing Watch", href: "https://globalfishingwatch.org/", desc: "Open vessel and ocean-activity data." },
];

export default function ResearchPage() {
  return (
    <>
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Student Research &amp; Innovation
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Research the solution, <span className="text-gradient">build the future</span>
            </h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-400">
              Practical research topics for students, researchers and young innovators who
              want to work on climate problems with technology. Every idea below names its
              data, its method and its limits — and no paper, DOI or dataset is invented.
            </p>
            <figure className="mt-8 max-w-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/research.jpg" alt="A scientist working in a laboratory" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: Stanford ENERGY (CC BY 2.5)</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="12 research areas"
          title="Pick a problem"
          description="From oil spills to solar roofs — each area is a real problem with real data behind it."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((a, i) => (
            <Reveal key={a.title} delay={(i % 3) * 90}>
              <div className="card-border h-full rounded-2xl p-5">
                <h2 className="font-display text-base font-semibold text-white">{a.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{a.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Research ideas — full structure"
          title="Six ideas, worked through"
          description="Each idea follows the same eight points: problem, research question, methodology, data sources, expected outcomes, ethical considerations and limitations."
        />
        <div className="mt-10 space-y-6">
          {ideas.map((idea, i) => (
            <Reveal key={idea.title}>
              <article className="card-border rounded-3xl p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
                  Research idea {i + 1}
                </p>
                <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                  {idea.title}
                </h2>
                <dl className="mt-5 space-y-4 text-sm leading-relaxed">
                  {[
                    ["Problem statement", idea.problem],
                    ["Research question", idea.question],
                    ["Methodology", idea.method],
                    ["Data sources", idea.data],
                    ["Expected outcomes", idea.outcomes],
                    ["Ethical considerations", idea.ethics],
                    ["Limitations", idea.limits],
                  ].map(([label, text]) => (
                    <div key={label} className="grid gap-1 sm:grid-cols-[180px_1fr]">
                      <dt className="font-semibold text-slate-200">{label}</dt>
                      <dd className="text-slate-400">{text}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Resources"
          title="Where the evidence lives"
          description="Authoritative sources for climate data and literature. Start here — and cite what you actually read."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {resources.map((r) => (
            <Reveal key={r.name}>
              <a
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
                className="card-border group block h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
              >
                <h2 className="font-display text-base font-semibold text-white group-hover:text-accent">
                  {r.name} ↗
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{r.desc}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <div className="card-border rounded-3xl p-6 sm:p-10">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              Write it properly — use ResearchHub
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-slate-400">
              Shery ResearchHub AI is our free research workspace: literature search, gap
              finder, citation checker and journal finder — built for students writing
              real papers, with real references and no invented citations.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/researchhub"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
              >
                Open ResearchHub
              </Link>
              <Link
                href="/blueguard"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
              >
                BlueGuard AI student access
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
