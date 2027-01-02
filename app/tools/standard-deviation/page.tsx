import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { StandardDeviation } from "@/components/career/stats-averages";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Standard Deviation Calculator — Sample & Population, APA Style" },
  description: "Calculate sample and population standard deviation with step-by-step working and an APA-style result line. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Standard Deviation Calculator | Sample & Population, APA Style",
    description: "Calculate sample and population standard deviation with step-by-step working and an APA-style result line. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/standard-deviation",
  },
  alternates: { canonical: "https://astolixgen.com/tools/standard-deviation" },
};

export default function Page() {
  return (
    <ToolShell
      title="Standard Deviation Calculator"
      lede="Calculate the standard deviation of your data — sample and population — with every step shown and an APA-style line you can paste into your report."
      related={[{ href: "/tools/variance", label: "Variance Calculator" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/mean-median-mode", label: "Mean Median Mode Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <StandardDeviation />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Sample or population?</h2>
          <p className="mt-2">Sample SD (s) divides by n − 1 and is the one to report for a sample. Population SD (σ) divides by n and is only for data that are the whole population.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">APA style</h2>
          <p className="mt-2">Report it as “M = 32.40, SD = 14.25” — mean first, then the sample standard deviation, both to the same decimal places.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Standard deviation is in the same units as your data, so it only makes sense to compare SDs measured in the same units — use the coefficient of variation for different scales.</p>
        </div>
      </div>
      <ToolGuide slug="standard-deviation" name="Standard Deviation Calculator" />
    </ToolShell>
  );
}
