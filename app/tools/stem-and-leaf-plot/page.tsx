import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { StemAndLeafPlot } from "@/components/career/charts-distribution";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Stem-and-Leaf Plot Maker — Sorted Stems & Leaves" },
  description: "Build a stem-and-leaf plot from your own numbers, with a key, counts per stem and step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Stem-and-Leaf Plot Maker — Sorted Stems & Leaves | AstolixGen",
    description: "Build a stem-and-leaf plot from your own numbers, with a key, counts per stem and step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/stem-and-leaf-plot",
  },
  alternates: { canonical: "https://astolixgen.com/tools/stem-and-leaf-plot" },
};

export default function Page() {
  return (
    <ToolShell
      title="Stem-and-Leaf Plot"
      lede="Paste your numbers and get a stem-and-leaf plot — every value kept, sorted, with a key that says how to read it."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <StemAndLeafPlot />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Why stems and leaves</h2>
          <p className="mt-2">A stem-and-leaf plot is a histogram that keeps every value. You see the shape of the data and you can still read each individual number off it.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">How to read it</h2>
          <p className="mt-2">The stem is everything except the last digit, the leaf is the last digit. Stem 4, leaf 5 means 45. The key on the plot says exactly that, so a reader never has to guess.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Stem-and-leaf works best for two-digit numbers and modest samples. With hundreds of values, or values with many decimal places, a histogram is clearer.</p>
        </div>
      </div>
      <ToolGuide slug="stem-and-leaf-plot" name="Stem-and-Leaf Plot" />
    </ToolShell>
  );
}
