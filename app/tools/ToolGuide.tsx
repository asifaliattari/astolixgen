import type { ToolGuideContent } from "./guide-types";
import { STATS_GUIDES } from "./guides-stats";
import { CHARTS_DIST_GUIDES } from "./guides-charts-dist";
import { CAREER_GUIDES } from "./guides-career";

const GUIDES: Record<string, ToolGuideContent> = {
  ...STATS_GUIDES,
  ...CHARTS_DIST_GUIDES,
  ...CAREER_GUIDES,
};

/**
 * Written guide rendered under a tool: what it does, how to use it step by
 * step, a worked example, tips and a short FAQ. Content is per-tool (see
 * guides-*.ts); a slug with no guide renders nothing, so a new tool page
 * never breaks — it simply has no guide until one is written.
 */
export default function ToolGuide({ slug, name }: { slug: string; name: string }) {
  const guide = GUIDES[slug];
  if (!guide) return null;
  return (
    <div className="mt-12 border-t border-white/5 pt-10">
      <h2 className="font-display text-xl font-semibold text-white">
        Guide: using the {name}
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">{guide.about}</p>

      <div className="mt-8 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-2">
        <div>
          <h3 className="font-display text-base font-semibold text-white">How to use it, step by step</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            {guide.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">Worked example</h3>
          <p className="mt-3">{guide.example}</p>
          <h3 className="mt-6 font-display text-base font-semibold text-white">Tips</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {guide.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="mt-10 font-display text-base font-semibold text-white">
        Frequently asked questions
      </h3>
      <div className="mt-4 max-w-3xl space-y-4">
        {guide.faq.map((f) => (
          <div key={f.q}>
            <h4 className="text-sm font-semibold text-white">{f.q}</h4>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
