import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { BoxPlotMaker } from "@/components/career/charts-distribution";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Box Plot Maker — Five-Number Summary & Outliers",
  description: "Draw a box plot from your own data: quartiles, median, whiskers and outliers, with step-by-step working. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Box Plot Maker — Five-Number Summary & Outliers | AstolixGen",
    description: "Draw a box plot from your own data: quartiles, median, whiskers and outliers, with step-by-step working. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/box-plot-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/box-plot-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Box Plot Maker"
      lede="Paste your data, one group per box, and get a box plot with the five-number summary, Tukey fences and outliers — with every step shown."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <BoxPlotMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">What a box plot shows</h2>
          <p className="mt-2">The box holds the middle half of your data, from the first quartile to the third. The line inside is the median, and the whiskers reach the most extreme values that are not outliers. Anything beyond the fences is plotted as a separate point.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Why compare boxes side by side</h2>
          <p className="mt-2">Two boxes on the same scale tell you at a glance which group is higher, which is more spread out, and whether one is skewed. Medians that sit off-centre inside their boxes are the first sign of skew.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">A box plot hides the shape of the data — two very different distributions can make the same box. Pair it with a violin plot or a histogram when the shape matters.</p>
        </div>
      </div>
      <ToolGuide slug="box-plot-maker" name="Box Plot Maker" />
    </ToolShell>
  );
}
