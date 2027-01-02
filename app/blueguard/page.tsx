import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  alternates: { canonical: "https://astolixgen.com/blueguard" },
  title: "BlueGuard AI — Intelligent Technology for Marine and Environmental Protection",
  description:
    "BlueGuard AI is an environmental technology initiative exploring how artificial intelligence, digital reporting, geospatial information and connected monitoring systems can support the detection, reporting and response to marine and environmental threats.",
};

/** Status label colours: Implemented (sea), Prototype (accent), Research stage (violet), Future (slate). */
function StatusBadge({ status }: { status: "Implemented" | "Prototype" | "Research stage" | "Future roadmap" }) {
  const cls =
    status === "Implemented"
      ? "border-sea/40 bg-sea/10 text-sea"
      : status === "Prototype"
        ? "border-accent/40 bg-accent/10 text-accent"
        : status === "Research stage"
          ? "border-viol/40 bg-viol/10 text-viol"
          : "border-white/15 bg-white/5 text-slate-400";
  return (
    <span className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}

export default function BlueGuardPage() {
  return (
    <>
      {/* Header */}
      <section className="bg-grid bg-glow pt-16">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 md:pt-20">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/blueguard-ai-logo.webp" alt="BlueGuard Ai — Oil Spill Detection logo" className="h-auto w-36 rounded-xl" />
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              BlueGuard AI · Environmental Technology
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              BlueGuard AI — Intelligent Technology for Marine and Environmental Protection
            </h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-400">
              BlueGuard AI is an environmental technology initiative exploring how artificial
              intelligence, digital reporting, geospatial information and connected monitoring
              systems can support the detection, reporting and response to marine and
              environmental threats.
            </p>
            <figure className="mt-8 max-w-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/batch-a/blueguard.jpg" alt="Satellite view of an oil spill in the Java Sea" className="aspect-[16/9] w-full rounded-2xl object-cover" loading="eager" />
              <figcaption className="mt-2 text-right text-xs text-slate-500">Photo: LAPAN (Public domain)</figcaption>
            </figure>
            <div className="mt-6 flex flex-wrap gap-2">
              <StatusBadge status="Implemented" />
              <span className="rounded-full border border-white/15 bg-ink/60 px-3 py-1 text-xs font-medium text-slate-200">
                Live detection: working prototype
              </span>
              <span className="rounded-full border border-white/15 bg-ink/60 px-3 py-1 text-xs font-medium text-slate-200">
                Own AI model: research stage
              </span>
              <span className="rounded-full border border-white/15 bg-ink/60 px-3 py-1 text-xs font-medium text-slate-200">
                Student access: coming soon
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* A. The Problem */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="A · The problem"
          title="The sea is watched too slowly"
          description="Oil spills and marine pollution are found late, reported slowly, and handled by people who often cannot see the same picture."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Oil spills and marine slicks", desc: "Oil on the sea harms birds, fish, beaches and fishing families — and the longer it stays unseen, the worse it gets." },
            { title: "Ship-related pollution", desc: "Discharges, waste and accidents from shipping add oil, chemicals and rubbish to the sea." },
            { title: "Marine waste", desc: "Plastic and debris drift for years, breaking into pieces that enter food chains." },
            { title: "Coastal environmental damage", desc: "Pollution hits mangroves, reefs and beaches — the natural defences that protect coasts." },
            { title: "Delayed incident reporting", desc: "A slick seen today can take days to reach the people who can act on it." },
            { title: "Fragmented communication", desc: "Fishers, researchers, ports and authorities each hold part of the picture — rarely the same one." },
          ].map((item, i) => (
            <Reveal key={item.title} delay={(i % 3) * 90}>
              <div className="card-border h-full rounded-2xl p-5">
                <h3 className="font-display text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* B. Proposed Technology Approach */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="B · Our proposed technology approach"
          title="Detection, reporting and response — in one picture"
          description="Each idea below is labelled with its real status. Nothing is called operational unless it has been implemented and tested."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {[
            { title: "AI-assisted environmental incident reporting", desc: "A structured way to report what was seen, where, and with what evidence — so reports are comparable, not just phone calls.", status: "Prototype" as const },
            { title: "Satellite and remote-sensing data integration", desc: "Satellite detections of possible oil slicks, shown on a map. The automatic 12-hour check is paused since 30 December 2026.", status: "Implemented" as const },
            { title: "Geographical incident mapping", desc: "Every detection on a map with a rolling 30-day window, so the current picture is always visible.", status: "Implemented" as const },
            { title: "Environmental authority directories", desc: "Who to contact, in which country, for which kind of incident — with the procedure for each.", status: "Prototype" as const },
            { title: "Community and researcher reporting", desc: "Students, researchers and coastal communities can report what they observe, with photos and coordinates.", status: "Research stage" as const },
            { title: "Monitoring and response coordination", desc: "One shared picture for reporters, researchers and authorities, so response is coordinated instead of duplicated.", status: "Research stage" as const },
            { title: "Data analysis and visual dashboards", desc: "Trends, counts and maps that turn detections into evidence anyone can read.", status: "Prototype" as const },
          ].map((item, i) => (
            <Reveal key={item.title} delay={(i % 2) * 90}>
              <div className="card-border h-full rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-base font-semibold text-white">{item.title}</h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* C. How It Could Work */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="C · How it could work"
          title="From a sighting to a response"
          description="The workflow BlueGuard AI is built around — each step honest about what exists today and what is still to come."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "1", title: "Environmental incident", desc: "A slick, spill or pollution event happens at sea or on the coast." },
            { n: "2", title: "Detection or community report", desc: "A satellite flags a possible slick, or a student, fisher or researcher reports what they saw." },
            { n: "3", title: "Location and evidence", desc: "Coordinates, time, photos and satellite imagery are attached to the report." },
            { n: "4", title: "AI-assisted analysis", desc: "The report is checked, compared with past detections, and given a confidence label — always “potential” until confirmed." },
            { n: "5", title: "Relevant authority or stakeholder", desc: "The right authority is identified from the directory for that country and incident type." },
            { n: "6", title: "Response coordination", desc: "The authority, the reporter and researchers share the same picture and coordinate." },
            { n: "7", title: "Follow-up and learning", desc: "Outcomes are recorded, so the next detection is faster and the evidence base grows." },
          ].map((s, i) => (
            <Reveal key={s.n} delay={(i % 4) * 90}>
              <div className="card-border h-full rounded-2xl p-5">
                <p className="font-display text-2xl font-bold text-accent">{s.n}</p>
                <h3 className="mt-2 font-display text-base font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.desc}</p>
              </div>
            </Reveal>
          ))}
          <Reveal delay={270}>
            <div className="flex h-full flex-col justify-center rounded-2xl border border-sea/30 bg-sea/5 p-5">
              <h3 className="font-display text-base font-semibold text-white">Honest labelling</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                Every detection is labelled “potential” until an official source confirms it.
                BlueGuard AI reports what satellites see — it does not declare a spill.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* D. Who Could Benefit */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="D · Who could benefit?"
          title="Built for the people who watch the sea"
        />
        <div className="mt-10 flex flex-wrap gap-3">
          {[
            "Environmental authorities",
            "Maritime and shipping organisations",
            "Researchers and universities",
            "Students",
            "Coastal communities",
            "NGOs",
            "Environmental protection organisations",
          ].map((b) => (
            <Reveal key={b}>
              <span className="inline-block rounded-full border border-white/15 bg-surface/60 px-4 py-2 text-sm font-medium text-slate-200">
                {b}
              </span>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8">
          <p className="max-w-3xl leading-relaxed text-slate-400">
            BlueGuard AI is a free, learning-first project for coasts that cannot afford
            enterprise systems. Its first home is the Pakistan coast — Karachi, Gadani and
            Port Qasim — where no free ship-tracking receiver covers the sea today.
          </p>
        </Reveal>
      </section>

      {/* E. Current Development Status */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="E · Current development status"
          title="What exists, what is being built, what is still research"
          description="Checked against the project record, November 2026. No partnerships, users, field trials or impact statistics are claimed — because none exist yet. The login and detection systems are deployed; student registration is not open yet."
        />
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-3 pr-4 font-medium">Feature</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 font-medium">Honest note</th>
              </tr>
            </thead>
            <tbody>
              {[
                { f: "Live slick detection (SkyTruth Cerulean)", s: "Implemented" as const, n: "Potential slicks detected from satellite data. The automatic 12-hour check is paused since 30 December 2026." },
                { f: "Vessel data (Global Fishing Watch)", s: "Implemented" as const, n: "No live ship positions now: our live source, AISStream, closed on 31 December 2026 and we need a new one. Karachi coast: 0 — no free receiver covers Pakistan’s coast." },
                { f: "Coastal Watch alerts", s: "Implemented" as const, n: "Built to check 19 named coasts every 12 hours; paused since 30 December 2026 — Karachi, the German Bight, Singapore, Boston, Plymouth and 8 USA areas." },
                { f: "Map — rolling 30-day window", s: "Implemented" as const, n: "The map always shows the last 30 days of detections." },
                { f: "Own AI detection model", s: "Research stage" as const, n: "A training pipeline exists, not a trained model. Detections today come from Cerulean, not our own model." },
                { f: "Login + email confirmation", s: "Implemented" as const, n: "Live on Render since 17 Nov 2026 — login with email confirmation, 24-hour JWT tokens." },
                { f: "Authorities directory + incident reporting", s: "Implemented" as const, n: "Code live on Render since 17 Nov 2026 with 19 organisations and 5 country procedures — production data not seeded yet." },
                { f: "Own Karachi shore AIS receiver", s: "Research stage" as const, n: "Not built. The first priority for fixing the Karachi coverage gap." },
                { f: "Urdu community alerts", s: "Future roadmap" as const, n: "Planned, not started." },
                { f: "Gadani shipbreaking focus", s: "Future roadmap" as const, n: "Planned, not started." },
              ].map((row) => (
                <tr key={row.f} className="border-b border-white/5 align-top">
                  <td className="py-3 pr-4 font-medium text-white">{row.f}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={row.s} />
                  </td>
                  <td className="py-3 leading-relaxed text-slate-400">{row.n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Reveal className="mt-6">
          <p className="text-sm leading-relaxed text-slate-500">
            Data attribution: vessel data is “Powered by Global Fishing Watch.” Slick
            detections use SkyTruth Cerulean and are always labelled potential.
          </p>
        </Reveal>
      </section>

      {/* F. Project Roadmap */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="F · Project roadmap"
          title="Where BlueGuard AI is going"
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            { phase: "Done", items: ["Live Cerulean detection and map", "Coastal Watch checks (now paused)", "GFW vessel data", "Public climate showcase (this site)", "Login + email confirmation — live 17 Nov 2026"] },
            { phase: "Now", items: ["Student access model (this page)", "BlueGuard showcase and documentation", "MIT Climate & Energy Prize application"] },
            { phase: "Next", items: ["Seed authorities directory (19 organisations)", "Incident reporting for verified students", "Own shore AIS receiver for Karachi"] },
            { phase: "Future", items: ["Urdu community alerts", "Gadani shipbreaking focus", "Field visits for ground-truthing (Karachi first)", "Detection-to-action with authorities"] },
          ].map((col, i) => (
            <Reveal key={col.phase} delay={i * 90}>
              <div className="card-border h-full rounded-2xl p-5">
                <h3 className="font-display text-base font-semibold text-white">{col.phase}</h3>
                <ul className="mt-3 space-y-2">
                  {col.items.map((it) => (
                    <li key={it} className="flex items-start gap-2 text-sm leading-relaxed text-slate-400">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sea" aria-hidden="true" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* G. What Happens After a Spill Is Detected */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="G · What happens after a spill is detected"
          title="Detection is only the start — then comes the response"
          description="Finding a slick is the first step. What follows is a response in three stages, as practised in Canada — a working example of how a national system answers a spill."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { n: "Stage 1", title: "Evaluation", desc: "Before any clean-up, responders build the picture: where the spill is, how close it is to sensitive habitats and wildlife, what kind and how much oil spilled, the water and shoreline, sea conditions, currents and tides, and the weather. That picture decides which clean-up methods fit." },
            { n: "Stage 2", title: "Clean-up", desc: "The slick is first contained with floating barricades, then the oil is recovered from the water — by mechanical recovery, or by natural recovery where that is safest. If oil reaches the shore, teams use sorbents, flushing, berms and vacuums." },
            { n: "Stage 3", title: "Disposal", desc: "Everything recovered has to go somewhere safe. Disposal of the oily waste is the polluter's responsibility, and the method depends on the type and amount of waste, the location, and the storage and disposal facilities available." },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 90}>
              <div className="card-border h-full rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sea">{s.n}</p>
                <h3 className="mt-2 font-display text-base font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8">
          <p className="max-w-3xl leading-relaxed text-slate-400">
            This is Canada&apos;s system, described by the Clear Seas Centre for Responsible
            Marine Shipping: the polluter pays for the clean-up under Canada&apos;s Marine
            Liability Act, and the response is a partnership between the polluter, the
            Canadian Coast Guard, specialist response organisations, governments and coastal
            communities.
          </p>
        </Reveal>
      </section>

      {/* Student access */}
      <section id="student-access" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6">
        <Reveal>
          <div className="bg-grid relative overflow-hidden rounded-3xl border border-white/10 px-6 py-12 sm:px-12">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-sea/10" />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sea">
                Student access
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Students operate BlueGuard AI — the public only reads about it
              </h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-slate-400">
                BlueGuard AI’s code and backend are not public. Students use the live tool
                through astolixgen.com, after signing in — and the tool itself is still
                being set up for student accounts, so registration opens soon.
              </p>
              <ol className="mt-6 max-w-2xl list-decimal space-y-3 pl-5 text-sm leading-relaxed text-slate-300">
                <li>
                  <strong className="text-white">Fill the form.</strong> A student registers
                  with their credentials and shows proof of identity once — a university,
                  school or college ID.
                </li>
                <li>
                  <strong className="text-white">Use it 10 times a day — no approval needed.</strong>{" "}
                  A registered student can operate BlueGuard AI 10 times a day straight away.
                  One use is one detection check or report.
                </li>
                <li>
                  <strong className="text-white">Want more? Ask for approval.</strong> For
                  more than 10 uses a day, the student requests approval. Asif Ali, the
                  admin, grants it after consideration — and raises their limit.
                </li>
              </ol>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-3 text-sm font-semibold text-ink transition-all hover:brightness-110"
                >
                  I am a student — register my interest
                </Link>
                <Link
                  href="/research"
                  className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-accent/60 hover:text-white"
                >
                  See student research ideas
                </Link>
              </div>
              <p className="mt-6 max-w-2xl text-xs leading-relaxed text-slate-500">
                Student access is being set up: the login, identity-proof and daily-limit
                system is not live yet. This page describes the approved model. The live
                tool is not linked from this page.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Sources */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <h2 className="font-display text-xl font-bold tracking-tight text-white">Sources &amp; attribution</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>
              <a href="https://skytruth.org/" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white">
                SkyTruth Cerulean ↗
              </a>{" "}
              — satellite detection of possible oil slicks.
            </li>
            <li>
              <a href="https://globalfishingwatch.org/" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white">
                Global Fishing Watch ↗
              </a>{" "}
              — vessel data. Shown as “Powered by Global Fishing Watch.”
            </li>
            <li>
              <a href="https://clearseas.org" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white">
                Clear Seas Centre for Responsible Marine Shipping ↗
              </a>{" "}
              — how Canada responds to oil spills; the source for the response stages above.
            </li>
            <li>
              <Link href="/marine-pollution" className="text-accent hover:text-white">
                Marine Pollution Guide
              </Link>{" "}
              — what marine pollution is and what coastal communities can do.
            </li>
          </ul>
        </Reveal>
      </section>
    </>
  );
}
