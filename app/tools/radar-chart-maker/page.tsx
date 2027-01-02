import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { RadarChartMaker } from "@/components/career/charts-xy";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Free Radar Chart Maker — Compare Profiles Across Categories" },
  description: "Draw a radar chart from your own data: multiple series as shapes across shared categories. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Radar Chart Maker — Compare Profiles Across Categories | AstolixGen",
    description: "Draw a radar chart from your own data: multiple series as shapes across shared categories. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/radar-chart-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/radar-chart-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Radar Chart Maker"
      lede="Paste categories and values and get a radar chart — each series a shape, so strengths and weaknesses show at a glance."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <RadarChartMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Reading a shape</h2>
          <p className="mt-2">Each spoke is one category. A series strong everywhere makes a large, even shape; a weak category pulls that corner towards the centre. Compare shapes, not just sizes.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Same scale, same story</h2>
          <p className="mt-2">All series share one scale — the largest value sets the outer ring. If one series is measured in different units, normalise it first or the shape is meaningless.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">Radar charts suit three to eight categories. With more, the spokes crowd together; with two, a line chart says more.</p>
        </div>
      </div>
      <ToolGuide slug="radar-chart-maker" name="Radar Chart Maker" />
    </ToolShell>
  );
}
