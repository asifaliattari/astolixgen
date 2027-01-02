import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { MedianAbsoluteDeviation } from "@/components/career/stats-relations";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Median Absolute Deviation Calculator",
  description: "Calculate the median absolute deviation (median |x − median|), with a robust SD estimate, step by step. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Median Absolute Deviation Calculator",
    description: "Calculate the median absolute deviation (median |x − median|), with a robust SD estimate, step by step. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/median-absolute-deviation",
  },
  alternates: { canonical: "https://astolixgen.com/tools/median-absolute-deviation" },
};

export default function Page() {
  return (
    <ToolShell
      title="Median Absolute Deviation Calculator"
      lede="The median absolute deviation is the robust measure of spread — the median distance from the median, barely moved by wild values."
      related={[{ href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/outliers", label: "Outliers Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <MedianAbsoluteDeviation />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Why robust?</h2>
          <p className="mt-2">Both the median and the MAD resist outliers: a single wild value changes the median by almost nothing, and the MAD by almost nothing too.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Scaled MAD</h2>
          <p className="mt-2">For roughly normal data, MAD × 1.4826 estimates the standard deviation — a robust SD you can use when outliers would inflate the ordinary one.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The MAD is zero when more than half your values are identical to the median — correct, but useless as a spread measure for such data.</p>
        </div>
      </div>
      <ToolGuide slug="median-absolute-deviation" name="Median Absolute Deviation Calculator" />
    </ToolShell>
  );
}
