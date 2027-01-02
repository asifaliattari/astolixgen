import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { SkewnessKurtosis } from "@/components/career/stats-relations";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Skewness and Kurtosis Calculator",
  description: "Calculate skewness and excess kurtosis (sample and population), with interpretation. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Skewness and Kurtosis Calculator",
    description: "Calculate skewness and excess kurtosis (sample and population), with interpretation. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/skewness-kurtosis",
  },
  alternates: { canonical: "https://astolixgen.com/tools/skewness-kurtosis" },
};

export default function Page() {
  return (
    <ToolShell
      title="Skewness and Kurtosis Calculator"
      lede="Is your distribution lopsided, and how heavy are its tails? Get skewness and excess kurtosis — sample and population — with the interpretation."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/outliers", label: "Outliers Calculator" }, { href: "/tools/correlation", label: "Correlation Calculator" }]}
    >
      <SkewnessKurtosis />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Reading skewness</h2>
          <p className="mt-2">Near 0 is symmetric. Positive means a long right tail (mean above median); negative means a long left tail. Beyond ±0.5 is clearly skewed.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Reading kurtosis</h2>
          <p className="mt-2">Excess kurtosis is 0 for a normal distribution. Positive means heavier tails and more outliers; negative means lighter tails.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Both measures need enough data (3+ for skewness, 4+ for kurtosis) and are very sensitive to outliers — one wild value can dominate them.</p>
        </div>
      </div>
      <ToolGuide slug="skewness-kurtosis" name="Skewness and Kurtosis Calculator" />
    </ToolShell>
  );
}
