import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { HarmonicMean } from "@/components/career/stats-averages";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Harmonic Mean Calculator",
  description: "Calculate the harmonic mean of positive numbers, with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Harmonic Mean Calculator",
    description: "Calculate the harmonic mean of positive numbers, with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/harmonic-mean",
  },
  alternates: { canonical: "https://astolixgen.com/tools/harmonic-mean" },
};

export default function Page() {
  return (
    <ToolShell
      title="Harmonic Mean Calculator"
      lede="The harmonic mean is the average for rates — average speed over equal distances, average price per unit, and similar problems."
      related={[{ href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }]}
    >
      <HarmonicMean />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When to use it</h2>
          <p className="mt-2">Use it when the thing being averaged is a rate with a fixed numerator — for example speed over equal distances. For equal times, the arithmetic mean is right instead.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Positive values only</h2>
          <p className="mt-2">The harmonic mean is only defined for positive numbers — zero or negative values have no harmonic mean, and the tool says so.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Harmonic ≤ geometric ≤ arithmetic mean, always. If the harmonic mean looks surprisingly small, one small value in the data is dominating it.</p>
        </div>
      </div>
      <ToolGuide slug="harmonic-mean" name="Harmonic Mean Calculator" />
    </ToolShell>
  );
}
