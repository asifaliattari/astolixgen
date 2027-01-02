import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Odds } from "@/components/career/stats-counting";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Odds Calculator — Odds to Probability & Back",
  description: "Convert odds to probability and probability to odds, with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Odds Calculator | Odds to Probability & Back",
    description: "Convert odds to probability and probability to odds, with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/odds",
  },
  alternates: { canonical: "https://astolixgen.com/tools/odds" },
};

export default function Page() {
  return (
    <ToolShell
      title="Odds Calculator"
      lede="Convert odds to probability — and probability back to odds — with the working shown."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/correlation", label: "Correlation Calculator" }]}
    >
      <Odds />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Odds or probability?</h2>
          <p className="mt-2">Odds of 3 to 2 mean 3 wins for every 2 losses: probability 3/5 = 0.6. Odds compare wins to losses; probability compares wins to all outcomes.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Decimal odds</h2>
          <p className="mt-2">Decimal odds are p / (1 − p). A probability of 0.6 is decimal odds 1.5 — the form bookmakers usually quote.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Odds are only defined for probabilities strictly between 0 and 1. A certain event (p = 1) has no finite odds.</p>
        </div>
      </div>
      <ToolGuide slug="odds" name="Odds Calculator" />
    </ToolShell>
  );
}
