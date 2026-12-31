"use client";

import { useState } from "react";

const ACCENTS: { name: string; hex: string; textClass: string; bgClass: string }[] = [
  { name: "Cyan", hex: "#22d3ee", textClass: "text-cyan-400", bgClass: "bg-cyan-400" },
  { name: "Violet", hex: "#8b5cf6", textClass: "text-violet-400", bgClass: "bg-violet-400" },
  { name: "Emerald", hex: "#10b981", textClass: "text-emerald-400", bgClass: "bg-emerald-400" },
  { name: "Amber", hex: "#f59e0b", textClass: "text-amber-400", bgClass: "bg-amber-400" },
];

const SECTIONS: { key: keyof Sections; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "features", label: "Features" },
  { key: "testimonials", label: "Testimonials" },
  { key: "cta", label: "CTA banner" },
];

type Sections = {
  hero: boolean;
  features: boolean;
  testimonials: boolean;
  cta: boolean;
};

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-accent" : "bg-slate-700"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
          checked ? "left-[1.375rem]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export default function PageBuilder() {
  const [headline, setHeadline] = useState<string>("Grow your business with AstolixGen");
  const [subheadline, setSubheadline] = useState<string>(
    "AI, automation, and IoT solutions built for real results.",
  );
  const [accentHex, setAccentHex] = useState<string>("#22d3ee");
  const [sections, setSections] = useState<Sections>({
    hero: true,
    features: true,
    testimonials: true,
    cta: true,
  });

  const accent = ACCENTS.find((a) => a.hex === accentHex) ?? ACCENTS[0];
  const safeHeadline = headline.trim() === "" ? "Your headline goes here" : headline.trim();

  const words = safeHeadline.split(" ");
  const accentWordIndex = words.length > 1 ? words.length - 1 : 0;

  const setSection = (key: keyof Sections, value: boolean) =>
    setSections((prev) => ({ ...prev, [key]: value }));

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* Controls */}
        <div className="space-y-6">
          <div>
            <label htmlFor="headline" className="mb-2 block text-sm font-semibold text-white">
              Headline
            </label>
            <input
              id="headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-ink p-3 text-slate-300 focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="subheadline" className="mb-2 block text-sm font-semibold text-white">
              Subheadline
            </label>
            <textarea
              id="subheadline"
              value={subheadline}
              onChange={(e) => setSubheadline(e.target.value)}
              rows={2}
              className="w-full resize-y rounded-xl border border-slate-800 bg-ink p-3 text-slate-300 focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-white">Accent color</p>
            <div className="flex gap-3">
              {ACCENTS.map((a) => (
                <button
                  key={a.hex}
                  type="button"
                  title={a.name}
                  aria-label={`Use ${a.name} accent`}
                  onClick={() => setAccentHex(a.hex)}
                  className={`h-10 w-10 rounded-full transition ${
                    accentHex === a.hex
                      ? "ring-2 ring-white ring-offset-2 ring-offset-surface"
                      : "hover:scale-110"
                  }`}
                  style={{ backgroundColor: a.hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-white">Sections</p>
            <div className="space-y-3">
              {SECTIONS.map((s) => (
                <div key={s.key} className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">{s.label}</span>
                  <Toggle
                    checked={sections[s.key]}
                    onChange={(v) => setSection(s.key, v)}
                    label={`${s.label} section`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live preview */}
        <div>
          <p className="mb-2 text-sm font-semibold text-white">
            Live preview <span className="ml-2 font-normal text-slate-500">updates instantly</span>
          </p>
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-ink">
            <div className="flex items-center gap-1.5 border-b border-slate-800 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="ml-3 text-xs text-slate-500">your-site.com</span>
            </div>

            <div className="space-y-0">
              {sections.hero && (
                <div className="px-6 py-10 text-center sm:px-10">
                  <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
                    {words.map((w, i) => (
                      <span key={i}>
                        {i === accentWordIndex ? (
                          <span className={accent.textClass}>{w}</span>
                        ) : (
                          w
                        )}
                        {i < words.length - 1 ? " " : ""}
                      </span>
                    ))}
                  </h2>
                  <p className="mx-auto mt-4 max-w-md text-slate-400">{subheadline}</p>
                  <button
                    type="button"
                    className={`mt-6 rounded-xl px-7 py-3 font-semibold text-ink ${accent.bgClass}`}
                    style={{ color: "#030712" }}
                  >
                    Get started
                  </button>
                </div>
              )}

              {sections.features && (
                <div className="border-t border-slate-800 px-6 py-8">
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      {
                        title: "AI Solutions",
                        text: "Text intelligence, forecasting, and smart automation trained on your data.",
                      },
                      {
                        title: "Automation Agents",
                        text: "Workflows that watch triggers and act — notifications, records, summaries.",
                      },
                      {
                        title: "IoT Systems",
                        text: "Sensors and dashboards that turn the physical world into live insight.",
                      },
                    ].map((f) => (
                      <div key={f.title} className="rounded-2xl border border-slate-800 bg-surface p-4">
                        <div
                          className="mb-3 h-1.5 w-10 rounded-full"
                          style={{ backgroundColor: accentHex }}
                        />
                        <p className="font-semibold text-white">{f.title}</p>
                        <p className="mt-1 text-sm text-slate-400">{f.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sections.testimonials && (
                <div className="border-t border-slate-800 px-6 py-8">
                  <p className="mb-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Sample testimonials — illustrative content only. Replace with genuine, permission-based customer feedback.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      {
                        quote:
                          "AstolixGen rebuilt our site and automated our order flow — response times dropped from days to minutes.",
                        name: "Bilal Raza",
                        role: "Owner, Raza Textiles",
                      },
                      {
                        quote:
                          "The dashboard shows our sensor data live. We finally make decisions on facts, not guesses.",
                        name: "Fatima Noor",
                        role: "Operations Lead, Noor Agri",
                      },
                    ].map((t) => (
                      <figure key={t.name} className="rounded-2xl border border-slate-800 bg-surface p-5">
                        <blockquote className="text-sm leading-relaxed text-slate-300">
                          “{t.quote}”
                        </blockquote>
                        <figcaption className="mt-4">
                          <p className={`text-sm font-semibold ${accent.textClass}`}>{t.name}</p>
                          <p className="text-xs text-slate-500">{t.role}</p>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              )}

              {sections.cta && (
                <div
                  className="border-t border-slate-800 px-6 py-10 text-center"
                  style={{ backgroundColor: `${accentHex}14` }}
                >
                  <p className="text-xl font-bold text-white">Ready to start your project?</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Tell us about your goal — we will map the fastest way to build it.
                  </p>
                  <button
                    type="button"
                    className={`mt-5 rounded-xl px-7 py-3 font-semibold ${accent.bgClass}`}
                    style={{ color: "#030712" }}
                  >
                    Talk to us
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
