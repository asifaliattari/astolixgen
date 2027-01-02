import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { CoefficientOfVariation } from "@/components/career/stats-averages";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Coefficient of Variation Calculator",
  description: "Find the coefficient of variation (SD ÷ mean × 100) to compare the relative spread of data sets on different scales. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Coefficient of Variation Calculator",
    description: "Find the coefficient of variation (SD ÷ mean × 100) to compare the relative spread of data sets on different scales. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/coefficient-of-variation",
  },
  alternates: { canonical: "https://astolixgen.com/tools/coefficient-of-variation" },
};

export default function Page() {
  return (
    <ToolShell
      title="Coefficient of Variation Calculator"
      lede="Compare the relative spread of data sets measured on different scales — the coefficient of variation has no unit, so it works where standard deviations cannot be compared."
      related={[{ href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/variance", label: "Variance Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <CoefficientOfVariation />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What the CV tells you</h2>
          <p className="mt-2">CV = (s / x̄) × 100. Under about 10% is usually low variability; above 30% is high — but judge against your own field's norms.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">When not to use it</h2>
          <p className="mt-2">The CV breaks down when the mean is near zero (the percentage explodes) and it makes no sense for data on an interval scale like temperature in °C.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The CV compares relative spread only. Two data sets can share a CV and still have completely different shapes — check a histogram too.</p>
        </div>
      </div>
      <ToolGuide slug="coefficient-of-variation" name="Coefficient of Variation Calculator" />
    </ToolShell>
  );
}
