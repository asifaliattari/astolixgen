import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { MeanAbsoluteDeviation } from "@/components/career/stats-relations";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Mean Absolute Deviation Calculator",
  description: "Calculate the mean absolute deviation (average |x − mean|), with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Mean Absolute Deviation Calculator",
    description: "Calculate the mean absolute deviation (average |x − mean|), with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/mean-absolute-deviation",
  },
  alternates: { canonical: "https://astolixgen.com/tools/mean-absolute-deviation" },
};

export default function Page() {
  return (
    <ToolShell
      title="Mean Absolute Deviation Calculator"
      lede="The mean absolute deviation is the average distance of each value from the mean — spread measured in the data's own units, without squaring."
      related={[{ href: "/tools/standard-deviation", label: "Standard Deviation Calculator" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/variance", label: "Variance Calculator" }, { href: "/tools/histogram-maker", label: "Histogram Maker" }]}
    >
      <MeanAbsoluteDeviation />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">MAD or standard deviation?</h2>
          <p className="mt-2">The MAD is easier to picture (an average distance) and is not inflated by squaring. The SD is more common in further statistics because its maths is cleaner.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">How it is worked out</h2>
          <p className="mt-2">Subtract the mean from each value, drop the signs, add the distances, divide by n. The tool shows the sum and the division.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">The MAD and the SD answer slightly different questions, so they are not interchangeable in formulas that expect one or the other.</p>
        </div>
      </div>
      <ToolGuide slug="mean-absolute-deviation" name="Mean Absolute Deviation Calculator" />
    </ToolShell>
  );
}
