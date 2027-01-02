import type { Metadata } from "next";
import ToolShell from "@/components/career/ToolShell";
import ToolGuide from "../ToolGuide";
import { PieChartMaker } from "@/components/career/charts-categorical";
import { OG_IMAGES } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Pie Chart Maker — Percentages & Slices",
  description: "Draw a pie chart from your own data: percentages, angles and a legend, step by step. Free, private, in your browser.",
  openGraph: { images: OG_IMAGES,
    title: "Free Pie Chart Maker — Percentages & Slices | AstolixGen",
    description: "Draw a pie chart from your own data: percentages, angles and a legend, step by step. Free, private, in your browser.",
    url: "https://astolixgen.com/tools/pie-chart-maker",
  },
  alternates: { canonical: "https://astolixgen.com/tools/pie-chart-maker" },
};

export default function Page() {
  return (
    <ToolShell
      title="Pie Chart Maker"
      lede="Paste categories and values and get a pie chart with percentages on every slice — the whole as 100%."
      related={[{ href: "/tools/histogram-maker", label: "Histogram Maker" }, { href: "/tools/box-plot-maker", label: "Box Plot Maker" }, { href: "/tools/descriptive-statistics", label: "Descriptive Statistics" }, { href: "/tools/scatter-chart-maker", label: "Scatter Chart Maker" }]}
    >
      <PieChartMaker />
      <div className="mt-12 grid gap-8 text-sm leading-relaxed text-slate-400 md:grid-cols-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">When a pie works</h2>
          <p className="mt-2">A pie works when the parts make one whole — market shares, budget splits, survey answers. The question it answers is always 'how big is this slice of the whole?'</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Percentages, not just sizes</h2>
          <p className="mt-2">Each slice is its value divided by the total, times 100. The angle is the percentage times 3.6 degrees, because a full circle is 360 degrees.</p>
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-white">Honest limits</h2>
          <p className="mt-2">More than six or seven slices and a pie becomes hard to read — the small slices blur together. For many categories, use a bar chart instead.</p>
        </div>
      </div>
      <ToolGuide slug="pie-chart-maker" name="Pie Chart Maker" />
    </ToolShell>
  );
}
