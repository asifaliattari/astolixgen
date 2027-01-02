import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  openGraph: {
    title: "Marine Pollution — Understanding Oil Slicks | AstolixGen",
    description: "A plain-language awareness guide to oil slicks and marine pollution: what a slick is, where it comes from, why it harms birds, fish and fishing families, how spills are fought, and what you can do.",
    url: "https://astolixgen.com/marine-pollution",
    images: [{ url: "/marine/slick-aerial.jpg", alt: "Aerial view of an oil slick on the sea, with response vessels working among streaks of oil" }],
  },
  twitter: {
    card: "summary",
    title: "Marine Pollution — Understanding Oil Slicks | AstolixGen",
    description: "A plain-language awareness guide to oil slicks and marine pollution: what a slick is, where it comes from, why it harms birds, fish and fishing families, how spills are fought, and what you can do.",
  },
  alternates: { canonical: "https://astolixgen.com/marine-pollution" },
  title: "Marine Pollution — Understanding Oil Slicks",
  description:
    "A plain-language awareness guide to oil slicks and marine pollution: what a slick is, where it comes from, why it harms birds, fish and fishing families, how spills are fought, and what you can do.",
};

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-2 text-xs leading-relaxed text-slate-500">{children}</p>
  );
}

export default function MarinePollutionPage() {
  return (
    <>
      {/* Page header */}
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Marine Pollution · Awareness
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              The film on the sea:{" "}
              <span className="text-gradient">understanding oil slicks.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              You have seen it on a cup of tea — a thin, shiny film of oil
              floating on top, refusing to mix. An oil slick is the same
              thing at the scale of an ocean. This page explains, in plain
              language and real photographs, what slicks are, where they
              come from, and why they matter to everyone who lives by the
              sea.
            </p>
          </Reveal>
          <Reveal className="mt-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marine/slick-aerial.jpg"
              alt="Aerial view of an oil slick on the sea, with response vessels working among rainbow-coloured streaks of oil"
              className="w-full rounded-2xl border border-white/10 object-cover"
            />
            <Caption>
              A major slick seen from the air: response ships work among
              streaks of oil that stretch to the horizon. A slick this size
              can begin from a single damaged tanker. Photo: Wikimedia
              Commons (CC BY-SA 4.0).
            </Caption>
          </Reveal>
        </div>
      </section>

      {/* What is a slick */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              What is an oil slick?
            </h2>
            <div className="mt-4 space-y-4 leading-relaxed text-slate-400">
              <p>
                Oil and water do not mix. Spilled oil floats, and it does
                not stay in a blob — it spreads out into a layer thinner
                than a sheet of paper, which is why even a small spill can
                cover a very large area of sea.
              </p>
              <p>
                The first sign is often a <strong className="text-slate-200">
                rainbow sheen</strong> — shifting colours on the surface,
                like the photograph beside this text. As the oil thickens
                and weathers it turns dark brown or black, breaks into
                patches and tar balls, and drifts with wind and current
                until it reaches a shore.
              </p>
              <p>
                Because the film sits on the surface and calms the tiny
                waves, a slick also looks different from space: satellites
                carrying radar can spot the unnaturally smooth patch day
                and night, through cloud. That is how large slicks are
                usually first noticed.
              </p>
            </div>
          </Reveal>
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marine/sheen.jpg"
              alt="Close-up of the rainbow-coloured sheen of an oil film"
              className="w-full rounded-2xl border border-white/10 object-cover"
            />
            <Caption>
              The rainbow sheen of a thin oil film — the sign to look for.
              If you see colours like this on harbour or beach water, oil
              is present. Photo: Pexels.
            </Caption>
          </Reveal>
        </div>
      </section>

      {/* Where it comes from */}
      <section className="border-y border-white/5 bg-white/[0.015]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <SectionHeading
            eyebrow="Causes"
            title="Where does the oil come from?"
            description="Big accidents make the news, but most oil in the sea arrives in smaller amounts, again and again."
            align="left"
          />
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-2">
            <Reveal>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/marine/tanker.jpg"
                alt="Aerial view of a large oil tanker at sea"
                className="w-full rounded-2xl border border-white/10 object-cover"
              />
              <Caption>
                Most of the world&apos;s oil travels by sea in tankers like
                this one — which is why shipping routes are where slicks
                most often begin. Photo: Pexels.
              </Caption>
            </Reveal>
            <Reveal>
              <ul className="space-y-4 leading-relaxed text-slate-400">
                <li>
                  <strong className="text-slate-200">Tanker and ship accidents</strong>{" "}
                  — groundings and collisions that tear open fuel or cargo tanks.
                </li>
                <li>
                  <strong className="text-slate-200">Offshore platforms and pipelines</strong>{" "}
                  — leaks and blowouts during drilling and transfer.
                </li>
                <li>
                  <strong className="text-slate-200">Routine shipping</strong>{" "}
                  — oily bilge water and tank washings released at sea, much
                  of it illegal, adding up drop by drop.
                </li>
                <li>
                  <strong className="text-slate-200">Ports, terminals and ship-breaking</strong>{" "}
                  — spills during loading, and oil and sludge washed off
                  beaches where old ships are dismantled.
                </li>
                <li>
                  <strong className="text-slate-200">The land itself</strong>{" "}
                  — used engine oil and factory waste poured into drains and
                  rivers, carried down to the coast.
                </li>
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why it harms */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-2xl font-bold text-white">
              Why it harms
            </h2>
            <div className="mt-4 space-y-4 leading-relaxed text-slate-400">
              <p>
                <strong className="text-slate-200">Birds</strong> are usually
                the first victims. Oil destroys the waterproofing of their
                feathers; they lose insulation, cannot fly or feed, and
                poison themselves trying to clean their feathers.
              </p>
              <p>
                <strong className="text-slate-200">Fish and shellfish</strong>{" "}
                absorb oil compounds that are toxic and can make seafood
                unsafe. Mangrove forests — the nurseries of the coast —
                suffocate when oil coats their breathing roots, and a
                damaged mangrove can take decades to return.
              </p>
              <p>
                <strong className="text-slate-200">People</strong> pay too:
                fishing families lose their catch and their income, beaches
                close, and cleaning a shoreline costs far more than
                preventing the spill. Oil in the sea does not disappear
                quickly — heavy residues can persist in mud and sand for
                many years.
              </p>
            </div>
          </Reveal>
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marine/pelicans.jpg"
              alt="Brown pelicans covered in oil, waiting to be cleaned after a spill"
              className="w-full rounded-2xl border border-white/10 object-cover"
            />
            <Caption>
              Pelicans coated in oil after a major spill, waiting for
              rescue teams to wash them. Many oiled birds do not survive.
              Photo: International Bird Rescue Research Center, via
              Wikimedia Commons (CC BY 2.0).
            </Caption>
          </Reveal>
        </div>
      </section>

      {/* How spills are fought */}
      <section className="border-y border-white/5 bg-white/[0.015]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <Reveal>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/marine/boom.jpg"
                alt="Response crews deploying an orange containment boom around a ship"
                className="w-full rounded-2xl border border-white/10 object-cover"
              />
              <Caption>
                Crews lay a floating containment boom — an orange barrier
                that corrals the oil so it can be collected. Photo: U.S.
                Navy / Patrick Nichols, via Wikimedia Commons (public
                domain).
              </Caption>
            </Reveal>
            <Reveal>
              <h2 className="font-display text-2xl font-bold text-white">
                How spills are fought
              </h2>
              <div className="mt-4 space-y-4 leading-relaxed text-slate-400">
                <p>
                  Speed decides everything. Responders surround the oil
                  with floating <strong className="text-slate-200">booms</strong>,
                  scoop it up with skimmer vessels, protect the most
                  sensitive shores first, and wash and treat oiled wildlife.
                </p>
                <p>
                  Aircraft and satellites search from above, because a slick
                  moves and spreads every hour. But even the best response
                  recovers only part of the oil — which is why watching the
                  sea, and catching a slick in its first hours, matters so
                  much.
                </p>
                <p>
                  Karachi has lived this lesson. In 2003 the tanker{" "}
                  <strong className="text-slate-200">Tasman Spirit</strong>{" "}
                  grounded at the entrance to Karachi Port and spilled about
                  27,000 to 30,000 tonnes of crude. Much of it landed on
                  Clifton Beach. By September the beach was largely clear, but
                  some oil stayed buried. Sources:{" "}
                  <a href="https://cedre.fr/en/resources/incident-information-sheets/tasman-spirit" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white">Cedre</a>,{" "}
                  <a href="https://www.itopf.org/in-action/case-studies/tasman-spirit-pakistan-2003/" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white">ITOPF</a>.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Footprints */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Footprints"
          title="Where the sea already carries oil"
          description="Four coasts, mapped from satellite radar. Every orange patch is a potential slick detection recorded by SkyTruth's Cerulean system, built on Sentinel-1 radar — a place where the sea's surface looked unnaturally smooth, the signature oil leaves behind. A detection is not proof of a spill; it is a footprint that deserves a human look."
          align="left"
        />
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marine/footprint-karachi.jpg"
              alt="Map of the Karachi coast with orange potential slick detection footprints clustered offshore"
              className="w-full rounded-2xl border border-white/10 object-cover"
            />
            <Caption>
              <strong className="text-slate-300">Karachi coast, Pakistan — 590 potential slick detections, 2023–2026.</strong>{" "}
              Our home coast: the harbour approaches, the Clifton–Korangi
              shore and the Gadani ship-breaking coast, watched from space.
            </Caption>
          </Reveal>
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marine/footprint-plymouth.jpg"
              alt="Map of Plymouth and the Western Channel with orange potential slick detection footprints"
              className="w-full rounded-2xl border border-white/10 object-cover"
            />
            <Caption>
              <strong className="text-slate-300">Plymouth &amp; the Western Channel, England — 1,258 potential slick detections, 2023–2026.</strong>{" "}
              One of the busiest shipping lanes in the world, at the door of
              Britain&apos;s marine science community.
            </Caption>
          </Reveal>
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marine/footprint-german-bight.jpg"
              alt="Map of the German Bight with dense orange potential slick detection footprints across the North Sea shipping lanes"
              className="w-full rounded-2xl border border-white/10 object-cover"
            />
            <Caption>
              <strong className="text-slate-300">German Bight, Germany — 4,210 potential slick detections, 2020–2026.</strong>{" "}
              Germany&apos;s North Sea coast, where the great Elbe and Weser
              shipping lanes meet the Wadden Sea shallows.
            </Caption>
          </Reveal>
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marine/footprint-boston.jpg"
              alt="Map of Boston and the Gulf of Maine with orange potential slick detection footprints"
              className="w-full rounded-2xl border border-white/10 object-cover"
            />
            <Caption>
              <strong className="text-slate-300">Boston &amp; the Gulf of Maine, USA — 1,207 potential slick detections, 2023–2026.</strong>{" "}
              A working fishing coast where a single spill reaches lobster
              grounds, whale habitat and harbour towns at once.
            </Caption>
          </Reveal>
        </div>

        <Reveal className="mt-10">
          <p className="text-sm leading-relaxed text-slate-500">
            Snapshot counts shown on this page (last reviewed 15 November
            2026). These are all-time totals of potential slick detections
            recorded by SkyTruth Cerulean on Sentinel-1 radar, over the year
            ranges shown under each map — they are not the same as the
            rolling totals shown by our Coastal Watch monitoring, which
            counts only the most recent period.
          </p>
        </Reveal>

        <Reveal className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-white">Keep reading</h2>
          <p className="mt-3 leading-relaxed text-slate-400">
            The story continues in our daily research posts, on the blog, and
            in our free book on life at sea.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:gap-6">
            <Link href="/maritime-daily" className="text-sm font-medium text-accent hover:text-white">
              Maritime Daily →
            </Link>
            <Link href="/blog" className="text-sm font-medium text-accent hover:text-white">
              Blog →
            </Link>
            <Link href="/learn/maritime-climate-awareness" className="text-sm font-medium text-accent hover:text-white">
              Maritime Climate Awareness — free book →
            </Link>
          </div>
        </Reveal>

        <Reveal className="mt-14 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">
            The startup behind this page
          </h2>
          <div className="mt-4 space-y-4 leading-relaxed text-slate-400">
            <p>
              <strong className="text-slate-200">AstolixGen</strong> is a
              young technology startup based in Karachi, Pakistan. By day we
              build AI and automation systems for businesses; from our own
              coast, we are also building a marine-pollution monitoring
              effort that watches named stretches of sea — the coasts
              mapped above among them — for the footprints oil leaves on
              water.
            </p>
            <p>
              The work is beginning to draw scientific interest. A senior
              scientist at{" "}
              <strong className="text-slate-200">
                Plymouth Marine Laboratory
              </strong>{" "}
              — the United Kingdom&apos;s marine research institute —
              replied to our enquiry calling the monitoring work
              &ldquo;ambitious and exciting&rdquo;, and asked for a
              demonstration and technical documentation. We count that as
              encouragement, not endorsement: the science still has to earn
              its place, in the open and under expert eyes.
            </p>
          </div>
        </Reveal>
      </section>

      {/* What you can do */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Your part"
          title="What you can do"
          description="You do not need a ship or a satellite to protect a coast. Four small things genuinely help."
          align="left"
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Reveal className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="font-display text-lg font-semibold text-white">
              Never pour oil into drains
            </h3>
            <p className="mt-3 leading-relaxed text-slate-400">
              Used engine oil tipped into a drain or onto open ground finds
              its way to the sea. Hand it to a workshop or collection point
              instead.
            </p>
          </Reveal>
          <Reveal className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="font-display text-lg font-semibold text-white">
              Learn the rainbow sign
            </h3>
            <p className="mt-3 leading-relaxed text-slate-400">
              A rainbow film, a fuel smell on the water, or black patches on
              the sand all mean oil. Noticing is the first step of every
              response.
            </p>
          </Reveal>
          <Reveal className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="font-display text-lg font-semibold text-white">
              Report what you see
            </h3>
            <p className="mt-3 leading-relaxed text-slate-400">
              Tell the Pakistan Maritime Security Agency, your port
              authority or the Sindh Environmental Protection Agency — with
              the place and time. An early report buys the response its
              most valuable hours.
            </p>
          </Reveal>
          <Reveal className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="font-display text-lg font-semibold text-white">
              Stand with the coast
            </h3>
            <p className="mt-3 leading-relaxed text-slate-400">
              Join beach cleanups, support the fishing and turtle
              communities who sound the alarm first, and share this page —
              awareness is a form of protection.
            </p>
          </Reveal>
        </div>
        <Reveal className="mt-12">
          <p className="text-xs leading-relaxed text-slate-500">
            An awareness page from AstolixGen. Photographs: aerial slick —
            Wikimedia Commons,{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Deepwater_Horizon_Oil_Spill_Aerial_Image.jpg"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              CC BY-SA 4.0
            </a>
            ; oil sheen and tanker — Pexels; oiled pelicans — International
            Bird Rescue Research Center via Wikimedia Commons,{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Gulf-Oiled-Pelicans-June-3-2010.jpg"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              CC BY 2.0
            </a>
            ; containment boom — U.S. Navy photo by Patrick Nichols via
            Wikimedia Commons, public domain. Footprint maps: ©
            OpenStreetMap contributors; detection data from SkyTruth
            Cerulean, built on Sentinel-1 satellite radar (European Space
            Agency).
          </p>
        </Reveal>
      </section>
    </>
  );
}
