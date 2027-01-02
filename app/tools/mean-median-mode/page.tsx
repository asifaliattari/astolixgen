import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { MeanMedianMode } from "@/components/career/stats-descriptive";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Mean Median Mode Calculator — with Quartiles",
  description: "Find the mean, median and mode of any data set, with quartiles, IQR and range and step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Mean Median Mode Calculator | with Quartiles",
    description: "Find the mean, median and mode of any data set, with quartiles, IQR and range and step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/mean-median-mode",
  },
  alternates: { canonical: "https://astolixgen.com/tools/mean-median-mode" },
};

export default function Page() {
  return (
    <ToolShell
      title="Mean Median Mode Calculator"
      lede="Find the mean, median and mode of your data, with quartiles, IQR and range — and see which average actually describes your data best."
      related={[{ href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/percentile", label: "Percentile Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <MeanMedianMode />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Which average to use?</h2>
          <p className="mt-2">The mean uses every value but is pulled by extremes. The median is the middle value and resists outliers. The mode is the most frequent value — the only average that works for categories too.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Quartiles and IQR</h2>
          <p className="mt-2">Q1 and Q3 split the sorted data into quarters; the IQR (Q3 − Q1) holds the middle half. Quartiles here use linear interpolation, the same method as Excel's PERCENTILE.INC.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">If no value repeats, there is no mode — the tool says so instead of inventing one. For skewed data, report the median and IQR alongside the mean.</p>
        </div>
      </div>
      <ToolGuide slug="mean-median-mode" name="Mean Median Mode Calculator" />
    </ToolShell>
  );
}
