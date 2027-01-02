import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { LineChartMaker } from "@/components/career/charts-xy";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Line Chart Maker — Trends Over Time & Categories" },
  description: "Draw a line chart from your own data: multiple series, markers, data labels and exports. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Line Chart Maker — Trends Over Time & Categories | AstolixGen",
    description: "Draw a line chart from your own data: multiple series, markers, data labels and exports. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/line-chart-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/line-chart-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Line Chart Maker"
      lede="Paste x labels with y values and get a line chart — one line or several, with exact values on hover and on the points."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <LineChartMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When lines work</h2>
          <p className="mt-2">Lines suit ordered data — years, months, measurements taken in order. The slope between two points is the change, and the eye reads it instantly.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Several lines, one scale</h2>
          <p className="mt-2">All series share the same axes, so compare their slopes and their levels. If two series live on wildly different scales, the smaller one will look flat — split it into a second chart.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">A line joins the points you have; it says nothing about what happened between them. With only two points, the line is just a guess about the middle.</p>
        </div>
      </div>
      <ToolGuide slug="line-chart-maker" name="Line Chart Maker" />
    </ToolShell>
  );
}
