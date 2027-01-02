import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { MeasuresOfDispersion } from "@/components/career/stats-descriptive";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Measures of Dispersion Calculator — Range, IQR, Variance, SD, CV" },
  description: "Measure spread with range, IQR, variance, standard deviation, coefficient of variation and mean absolute deviation, with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Measures of Dispersion Calculator | Range, IQR, Variance, SD, CV",
    description: "Measure spread with range, IQR, variance, standard deviation, coefficient of variation and mean absolute deviation, with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/measures-of-dispersion",
  },
  alternates: { canonical: "https://astolixgen.com/tools/measures-of-dispersion" },
};

export default function Page() {
  return (
    <ToolShell
      title="Measures of Dispersion Calculator"
      lede="How spread out is your data? Get the range, IQR, variance, standard deviation, coefficient of variation and mean absolute deviation — each with its working shown."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/variance", label: "Variance Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <MeasuresOfDispersion />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Which measure of spread?</h2>
          <p className="mt-2">Range is quick but fragile. IQR ignores the extremes. Variance and SD use every value but are pulled by outliers. CV has no unit, so it compares data sets on different scales.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Sample or population?</h2>
          <p className="mt-2">Both are shown: sample variance divides by n − 1, population variance by n. Use the sample version when your data are a sample from something larger.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Spread alone says nothing about shape — two very different distributions can share the same standard deviation. Pair this with a histogram to see the shape.</p>
        </div>
      </div>
      <ToolGuide slug="measures-of-dispersion" name="Measures of Dispersion Calculator" />
    </ToolShell>
  );
}
