import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { GeometricMean } from "@/components/career/stats-averages";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Geometric Mean Calculator",
  description: "Calculate the geometric mean of positive numbers, with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Geometric Mean Calculator",
    description: "Calculate the geometric mean of positive numbers, with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/geometric-mean",
  },
  alternates: { canonical: "https://astolixgen.com/tools/geometric-mean" },
};

export default function Page() {
  return (
    <ToolShell
      title="Geometric Mean Calculator"
      lede="The geometric mean is the right average for growth rates, ratios and percentages — anywhere you multiply rather than add."
      related={[{ href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }]}
    >
      <GeometricMean />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When to use it</h2>
          <p className="mt-2">Average growth over years, average ratios, index numbers. For ordinary measurements added together, use the arithmetic mean instead.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Positive values only</h2>
          <p className="mt-2">The geometric mean is only defined for positive numbers — zero or negative values have no geometric mean, and the tool says so instead of giving a wrong answer.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The geometric mean is always less than or equal to the arithmetic mean. If the two are far apart, your data are very spread out.</p>
        </div>
      </div>
      <ToolGuide slug="geometric-mean" name="Geometric Mean Calculator" />
    </ToolShell>
  );
}
