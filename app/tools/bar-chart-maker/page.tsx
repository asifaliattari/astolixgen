import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { BarChartMaker } from "@/components/career/charts-categorical";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Bar Chart Maker — Grouped Bars, Vertical & Horizontal" },
  description: "Draw a bar chart from your own data: grouped series, vertical or horizontal, data labels and exports. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Bar Chart Maker — Grouped Bars, Vertical & Horizontal | AstolixGen",
    description: "Draw a bar chart from your own data: grouped series, vertical or horizontal, data labels and exports. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/bar-chart-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/bar-chart-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Bar Chart Maker"
      lede="Paste categories and values and get a bar chart — vertical or horizontal, one series or several side by side, with exact values on hover."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <BarChartMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When bars beat lines</h2>
          <p className="mt-2">Bars suit categories — subjects, months, groups. Lines suit a continuous scale like time. If your x-axis is categories, bars are the honest choice.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Reading grouped bars</h2>
          <p className="mt-2">Bars for the same category sit side by side, so you compare series within a category first, then across categories. Keep the number of series small or the chart turns to noise.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Bar charts start at zero for a reason: cutting the axis makes small differences look huge. This maker always starts at zero.</p>
        </div>
      </div>
      <ToolGuide slug="bar-chart-maker" name="Bar Chart Maker" />
    </ToolShell>
  );
}
