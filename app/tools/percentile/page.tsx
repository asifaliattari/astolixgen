import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { Percentile } from "@/components/career/stats-counting";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Percentile Calculator — Value & Rank",
  description: "Find the value at any percentile and the percentile rank of any value, with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Percentile Calculator | Value & Rank",
    description: "Find the value at any percentile and the percentile rank of any value, with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/percentile",
  },
  alternates: { canonical: "https://astolixgen.com/tools/percentile" },
};

export default function Page() {
  return (
    <ToolShell
      title="Percentile Calculator"
      lede="Find the value at any percentile — and the percentile rank of any value — with the interpolation working shown."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/outliers", label: "Outliers Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <Percentile />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Two directions</h2>
          <p className="mt-2">“Value at percentile” answers “what score is the 75th percentile?”; “percentile rank” answers “what percentile is a score of 30?”. Both use the same sorted data.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">How it interpolates</h2>
          <p className="mt-2">Percentiles use linear interpolation, the same method as Excel's PERCENTILE.INC: the position is (n − 1) × p/100, and the value between two neighbours is filled in proportionally.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Percentile rank counts values at or below yours with the standard (below + 0.5 × equal) / n rule — other textbooks use slightly different rules, so small differences are normal.</p>
        </div>
      </div>
      <ToolGuide slug="percentile" name="Percentile Calculator" />
    </ToolShell>
  );
}
